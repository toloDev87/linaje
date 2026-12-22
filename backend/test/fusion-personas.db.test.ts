import type { FastifyInstance } from 'fastify'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Fusión de duplicados sobre una base real: necesita TEST_DATABASE_URL (base desechable, con las migraciones pasadas)
const TEST_DB = process.env.TEST_DATABASE_URL
const run = Date.now().toString(36)

let app: FastifyInstance
let token = ''
let trees = 0

async function call(method: string, url: string, payload?: unknown) {
  const res = await app.inject({
    method: method as 'GET',
    url,
    payload: payload as Record<string, unknown>,
    headers: token ? { authorization: `Bearer ${token}` } : {},
    remoteAddress: '10.9.0.1',
  })
  return { status: res.statusCode, body: res.body ? res.json() : null }
}

async function newTree() {
  trees += 1
  const res = await call('POST', '/trees', { name: `Fusion ${trees}`, slug: `fusion-${trees}-${run}`, visitorPassword: 'compartir-familia-1', contributorPassword: 'compartir-familia-1' })
  expect(res.status).toBe(201)
  return (res.body.tree?.id ?? res.body.id) as string
}

describe.skipIf(!TEST_DB)('fusión de duplicados (base real)', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test'
    process.env.DATABASE_URL = TEST_DB
    process.env.JWT_SECRET = 'test-secret-with-sufficient-length'
    process.env.CORS_ORIGIN = 'http://localhost:5173'
    const { env } = await import('../src/config/env.js')
    const { createApp } = await import('../src/app.js')
    app = createApp()
    env.ALLOW_REGISTRATION = true
    const res = await call('POST', '/auth/register', { email: `fusion-${run}@ejemplo.es`, password: 'mot-de-passe-solide', firstName: 'Ana' })
    expect(res.status).toBe(201)
    token = res.body.token
  })

  afterAll(async () => {
    await app?.close()
  })

  const setup = async () => {
    const treeId = await newTree()
    const add = async (firstName: string, over: Record<string, unknown> = {}) => {
      const res = await call('POST', `/trees/${treeId}/persons`, { firstName, lastName: 'García', ...over })
      expect(res.status).toBe(201)
      return res.body.person.id as string
    }
    const link = async (parentPersonId: string, childPersonId: string, viaUnionId?: string) => {
      const res = await call('POST', `/trees/${treeId}/links`, { parentPersonId, childPersonId, ...(viaUnionId ? { viaUnionId } : {}) })
      expect(res.status).toBe(201)
    }
    const union = async (partner1PersonId: string, partner2PersonId: string, over: Record<string, unknown> = {}) => {
      const res = await call('POST', `/trees/${treeId}/unions`, { partner1PersonId, partner2PersonId, ...over })
      expect(res.status).toBe(201)
      return res.body.union.id as string
    }
    const merge = (drop: string, into: string) => call('POST', `/trees/${treeId}/persons/${drop}/merge`, { into })
    const graph = async () => (await call('GET', `/trees/${treeId}/graph`)).body.graph
    return { treeId, add, link, union, merge, graph }
  }

  it('rechaza a padre e hijo, abuelo y nieto, y pareja, sin tocar nada', async () => {
    const { add, link, union, merge, graph } = await setup()
    const [abuelo, padre, nieto, pareja] = [await add('Juan'), await add('Juan'), await add('Juan'), await add('Juan')]
    await link(abuelo, padre)
    await link(padre, nieto)
    await union(nieto, pareja)
    for (const [drop, into] of [[padre, abuelo], [abuelo, padre], [nieto, abuelo], [abuelo, nieto], [pareja, nieto]]) {
      const res = await merge(drop, into)
      expect(res.status).toBe(409)
      expect(res.body.error).toBe('persons_related')
    }
    expect((await graph()).persons).toHaveLength(4)
  })

  it('no repite uniones ni filiaciones cuando las dos fichas comparten familia', async () => {
    const { add, link, union, merge, graph } = await setup()
    const [keep, drop, pareja, hijo] = [await add('Juan'), await add('Juan'), await add('Eva'), await add('Luis')]
    const kept = await union(keep, pareja)
    const moved = await union(pareja, drop, { startDate: '1950-06-12' })
    await link(keep, hijo)
    await link(drop, hijo, moved)
    await link(pareja, hijo, moved)

    expect((await merge(drop, keep)).status).toBe(200)

    const after = await graph()
    expect(after.unions).toHaveLength(1)
    expect(after.unions[0].id).toBe(kept)
    expect(after.unions[0].startDate).toContain('1950-06-12')
    expect(after.filiations.map((f: { parentPersonId: string }) => f.parentPersonId).sort()).toEqual([keep, pareja].sort())
    expect(after.filiations.every((f: { viaUnionId: string }) => f.viaUnionId === kept)).toBe(true)
  })

  it('fusiona a dos personas etiquetadas en la misma foto', async () => {
    const { treeId, add, merge } = await setup()
    const [keep, drop, otra] = [await add('Juan'), await add('Juan'), await add('Eva')]
    const photo = (id: string) => app.prisma.mediaItem.create({ data: { id, treeId, personId: otra, type: 'photo', mimeType: 'image/webp', filePath: `${id}.webp`, sizeBytes: 1 } })
    const [ambas, sola] = [await photo(`ambas-${run}`), await photo(`sola-${run}`)]
    await app.prisma.mediaPersonTag.createMany({
      data: [[ambas.id, keep], [ambas.id, drop], [sola.id, drop]].map(([mediaId, personId]) => ({ treeId, mediaId, personId })),
    })
    expect((await merge(drop, keep)).status).toBe(200)
    const tags = await app.prisma.mediaPersonTag.findMany({ where: { treeId } })
    expect(tags.map((tag) => [tag.mediaId, tag.personId]).sort()).toEqual([[ambas.id, keep], [sola.id, keep]].sort())
  })

  it('conserva la precisión de las fechas, las coordenadas, la nota y la raíz del árbol', async () => {
    const { treeId, add, merge } = await setup()
    const keep = await add('Juan', { notes: 'Nota A' })
    const drop = await add('Juan', { notes: 'Nota B', birthDate: '1900-01-01', birthDatePrecision: 'about', isDeceased: true, birthPlace: 'Madrid', birthLat: 40.4, birthLng: -3.7 })
    expect((await call('PATCH', `/trees/${treeId}`, { rootPersonId: drop })).status).toBe(200)

    expect((await merge(drop, keep)).status).toBe(200)

    const person = await app.prisma.person.findUniqueOrThrow({ where: { id: keep } })
    expect(person).toMatchObject({ birthDatePrecision: 'about', isDeceased: true, birthPlace: 'Madrid', birthLat: 40.4, birthLng: -3.7, notes: 'Nota A\n\nNota B' })
    expect(person.birthDate?.toISOString().slice(0, 10)).toBe('1900-01-01')
    expect((await app.prisma.tree.findUniqueOrThrow({ where: { id: treeId } })).rootPersonId).toBe(keep)
  })

  it('una fecha al día gana a una aproximada, y no al revés', async () => {
    const { add, merge } = await setup()
    const about = { birthDate: '1930-01-01', birthDatePrecision: 'about' }
    for (const [mine, theirs, expected] of [[about, { birthDate: '1930-05-02' }, '1930-05-02'], [{ birthDate: '1930-05-02' }, about, '1930-05-02'], [about, { birthDate: '1931-01-01' }, '1930-01-01']] as const) {
      const [keep, drop] = [await add('Juan', mine), await add('Juan', theirs)]
      expect((await merge(drop, keep)).status).toBe(200)
      const person = await app.prisma.person.findUniqueOrThrow({ where: { id: keep } })
      expect(person.birthDate?.toISOString().slice(0, 10)).toBe(expected)
      expect(person.birthDatePrecision).toBe(expected === '1930-01-01' ? 'about' : null)
    }
  })

  it('no mezcla el encuadre ni las coordenadas de la duplicada con datos que ya existían', async () => {
    const { add, merge } = await setup()
    const keep = await add('Juan', { birthPlace: 'Sevilla' })
    const drop = await add('Juan', { birthPlace: 'Madrid', birthLat: 40.4, birthLng: -3.7 })
    await app.prisma.person.update({ where: { id: keep }, data: { avatarPath: 'keep.webp' } })
    await app.prisma.person.update({ where: { id: drop }, data: { avatarPath: 'drop.webp', avatarCrop: { x: 0.2, y: 0.2, zoom: 3 } } })
    expect((await merge(drop, keep)).status).toBe(200)
    expect(await app.prisma.person.findUniqueOrThrow({ where: { id: keep } })).toMatchObject({ avatarPath: 'keep.webp', avatarCrop: null, birthPlace: 'Sevilla', birthLat: null })
  })

  it('deja un solo nacimiento, con las fuentes de la duplicada, y pasa el resto de momentos', async () => {
    const { treeId, add, merge } = await setup()
    const [keep, drop] = [await add('Juan'), await add('Juan')]
    const event = (person: string, body: Record<string, unknown>) => call('POST', `/trees/${treeId}/persons/${person}/life/events`, body)
    expect((await event(keep, { type: 'birth', notes: 'En casa' })).status).toBe(201)
    expect((await event(drop, { type: 'birth', sources: 'Registro civil' })).status).toBe(201)
    expect((await event(drop, { type: 'baptism', place: 'Madrid' })).status).toBe(201)
    expect((await merge(drop, keep)).status).toBe(200)
    const events = await app.prisma.lifeEvent.findMany({ where: { treeId, deletedAt: null }, orderBy: { type: 'asc' } })
    expect(events.map((e) => [e.type, e.personId])).toEqual([['baptism', keep], ['birth', keep]])
    expect(events[1]).toMatchObject({ notes: 'En casa', sources: 'Registro civil' })
  })
})
