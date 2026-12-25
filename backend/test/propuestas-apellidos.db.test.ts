import type { FastifyInstance } from 'fastify'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Propuestas de la familia con apellidos y coordenadas, y propuestas pendientes tras una fusión: necesita TEST_DATABASE_URL
const TEST_DB = process.env.TEST_DATABASE_URL
const run = Date.now().toString(36)
const PASSWORD = 'compartir-familia-1'

let app: FastifyInstance
let owner = ''
let family = ''
let treeId = ''

async function call(method: string, url: string, token?: string, payload?: unknown) {
  const res = await app.inject({
    method: method as 'GET',
    url,
    payload: payload as Record<string, unknown>,
    headers: token ? { authorization: `Bearer ${token}` } : {},
    remoteAddress: '10.9.0.7',
  })
  return { status: res.statusCode, body: res.body ? res.json() : null }
}

describe.skipIf(!TEST_DB)('propuestas con apellidos y coordenadas (base real)', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test'
    process.env.DATABASE_URL = TEST_DB
    process.env.JWT_SECRET = 'test-secret-with-sufficient-length'
    process.env.CORS_ORIGIN = 'http://localhost:5173'
    const { env } = await import('../src/config/env.js')
    const { createApp } = await import('../src/app.js')
    app = createApp()
    env.ALLOW_REGISTRATION = true
    owner = (await call('POST', '/auth/register', undefined, { email: `propuestas-${run}@ejemplo.es`, password: 'mot-de-passe-solide', firstName: 'Ana' })).body.token
    const tree = await call('POST', '/trees', owner, { name: 'Propuestas', slug: `propuestas-${run}`, visitorPassword: PASSWORD, contributorPassword: PASSWORD })
    treeId = tree.body.tree?.id ?? tree.body.id
    family = (await call('POST', `/trees/${treeId}/access/unlock`, undefined, { password: PASSWORD })).body.token
    expect(family).toBeTruthy()
  })

  afterAll(async () => {
    await app?.close()
  })

  const add = async (firstName: string, over: Record<string, unknown> = {}) => (
    (await call('POST', `/trees/${treeId}/persons`, owner, { firstName, lastName: 'García', deathDate: '1980-01-01', ...over })).body.person.id as string
  )
  const propose = async (changes: unknown[]) => {
    const res = await call('POST', `/trees/${treeId}/contributions/sessions`, family, { title: 'Propuesta', submittedByLabel: 'Prima', changes })
    expect(res.status).toBe(201)
    return res.body.session.id as string
  }
  const approve = (id: string) => call('POST', `/trees/${treeId}/contributions/sessions/${id}/review`, owner, { decision: 'approved' })
  const personOf = async (id: string) => (await call('GET', `/trees/${treeId}/graph`, owner)).body.graph.persons.find((p: { id: string }) => p.id === id)

  it('una propuesta que solo cambia apellidos o coordenadas se aprueba y llega al árbol', async () => {
    const id = await add('Juan', { apellido1: 'Garcia' })
    const session = await propose([{ entityType: 'person', action: 'update', entityId: id, after: { apellido1: 'García', apellido2: 'López' } }])
    const change = await app.prisma.contributionChange.findFirstOrThrow({ where: { sessionId: session } })
    expect(change.beforeJson).toMatchObject({ apellido1: 'Garcia', apellido2: null, birthLat: null })
    expect((await approve(session)).status).toBe(200)
    expect((await approve(await propose([{ entityType: 'person', action: 'update', entityId: id, after: { birthLat: 40.4, birthLng: -3.7 } }]))).status).toBe(200)
    expect(await personOf(id)).toMatchObject({ apellido1: 'García', apellido2: 'López', birthLat: 40.4, birthLng: -3.7 })
  })

  it('una persona propuesta conserva sus dos apellidos', async () => {
    const session = await propose([{ entityType: 'person', action: 'create', after: { firstName: 'Luis', lastName: 'García López', apellido1: 'García', apellido2: 'López', deathDate: '1990-01-01' } }])
    expect((await approve(session)).status).toBe(200)
    expect(await app.prisma.person.findFirstOrThrow({ where: { treeId, firstName: 'Luis' } })).toMatchObject({ apellido1: 'García', apellido2: 'López' })
  })

  it('tras una fusión, lo propuesto sobre la duplicada se aplica a la que queda, salvo su borrado', async () => {
    const [keep, drop, eva] = [await add('Pedro', { nickname: 'Perico' }), await add('Pedro', { birthPlace: 'Vigo' }), await add('Eva')]
    const existing = (await call('POST', `/trees/${treeId}/unions`, owner, { partner1PersonId: drop, partner2PersonId: await add('Pilar'), unionType: 'mariage' })).body.union.id
    const update = await propose([{ entityType: 'person', action: 'update', entityId: drop, after: { profession: 'Cartero' } }])
    const couple = await propose([{ entityType: 'union', action: 'create', after: { partner1PersonId: drop, partner2PersonId: eva, unionType: 'mariage' } }])
    const wedding = await propose([{ entityType: 'union', action: 'update', entityId: existing, after: { startDate: '1950-06-01' } }])
    const removal = await propose([
      { entityType: 'person', action: 'delete', entityId: drop },
      { entityType: 'union', action: 'create', after: { partner1PersonId: keep, partner2PersonId: drop, unionType: 'mariage' } },
      { entityType: 'person', action: 'update', entityId: eva, after: { profession: 'Maestra' } },
    ])
    expect((await call('POST', `/trees/${treeId}/persons/${drop}/merge`, owner, { into: keep })).status).toBe(200)

    const moved = await app.prisma.contributionChange.findFirstOrThrow({ where: { sessionId: update } })
    expect(moved).toMatchObject({ entityId: keep, beforeJson: { nickname: 'Perico', birthPlace: 'Vigo', profession: null } })
    for (const id of [update, couple, wedding]) {
      const review = await approve(id)
      expect([review.status, review.body.approvedCount, review.body.conflictCount]).toEqual([200, 1, 0])
    }
    const mixed = await approve(removal)
    expect([mixed.status, mixed.body.approvedCount, mixed.body.rejectedCount]).toEqual([200, 1, 2])
    expect(await personOf(keep)).toMatchObject({ profession: 'Cartero' })
    expect(await personOf(eva)).toMatchObject({ profession: 'Maestra' })
    const unions = await app.prisma.union.findMany({ where: { treeId, deletedAt: null } })
    expect(unions).toHaveLength(2)
    expect(unions.every((union) => union.partner1PersonId === keep)).toBe(true)
  })

  it('las fuentes del nacimiento se guardan también en lista, y el árbol da la precisión de la boda', async () => {
    const [id, pareja] = [await add('Rosa'), await add('Blas')]
    const sourceList = [{ title: 'Registro civil', kind: 'registre', reference: 'acta 4' }]
    expect((await call('POST', `/trees/${treeId}/persons/${id}/life/events`, owner, { type: 'birth', sources: 'Registro civil, acta 4', sourceList })).status).toBe(201)
    expect((await app.prisma.lifeEvent.findFirstOrThrow({ where: { personId: id, type: 'birth' } })).sourceList).toEqual(sourceList)

    const union = await call('POST', `/trees/${treeId}/unions`, owner, { partner1PersonId: id, partner2PersonId: pareja, unionType: 'mariage' })
    expect((await call('PATCH', `/trees/${treeId}/unions/${union.body.union.id}`, owner, { startDate: '1950-01-01', startDatePrecision: 'about' })).status).toBe(200)
    const { graph } = (await call('GET', `/trees/${treeId}/graph`, owner)).body
    expect(graph.unions.find((u: { id: string }) => u.id === union.body.union.id)).toMatchObject({ startDatePrecision: 'about' })
  })
})
