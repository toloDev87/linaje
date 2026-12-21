import { describe, expect, it, vi } from 'vitest'
import { mergePersonInto } from '../src/lib/merge-person.js'

const person = (over: Record<string, unknown> = {}) => ({
  id: 'keep', birthName: null, apellido1: null, apellido2: null, nickname: null, birthDate: null,
  deathDate: null, birthPlace: null, deathPlace: null, profession: null, region: null,
  nationality: null, notes: null, avatarPath: null, avatarMimeType: null, avatarCrop: null,
  avatarBlurhash: null, sex: null, ...over,
})

function dbMock(keep: unknown, drop: unknown) {
  return {
    person: {
      findFirst: vi.fn(async ({ where }: { where: { id: string } }) => (where.id === 'keep' ? keep : drop)),
      update: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
    union: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    parentChildLink: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    mediaItem: { updateMany: vi.fn().mockResolvedValue({ count: 2 }) },
    mediaPersonTag: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    lifeEvent: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
  }
}

describe('fusión de dos personas duplicadas', () => {
  it('pasa uniones, filiaciones, medios, etiquetas y momentos a la que se queda', async () => {
    const db = dbMock(person(), person({ id: 'drop' }))
    const result = await mergePersonInto(db as never, 't1', 'keep', 'drop', 'u1')
    expect(result).toEqual({ unions: 2, links: 2, medias: 2, tags: 1, events: 1 })
    expect(db.union.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { partner1PersonId: 'keep' } }))
    expect(db.union.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { partner2PersonId: 'keep' } }))
    expect(db.mediaItem.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { personId: 'keep' } }))
    expect(db.person.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'drop', treeId: 't1', deletedAt: null },
    }))
  })

  it('copia los datos que le faltan a la que se queda', async () => {
    const db = dbMock(person(), person({ id: 'drop', birthPlace: 'Limoges', apellido1: 'García' }))
    await mergePersonInto(db as never, 't1', 'keep', 'drop', 'u1')
    expect(db.person.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'keep' },
      data: expect.objectContaining({ birthPlace: 'Limoges', apellido1: 'García' }),
    }))
  })

  it('no toca nada si una de las dos no existe o son la misma', async () => {
    const db = dbMock(person(), null)
    expect(await mergePersonInto(db as never, 't1', 'keep', 'drop', 'u1')).toBeNull()
    expect(db.person.updateMany).not.toHaveBeenCalled()
    expect(await mergePersonInto(db as never, 't1', 'keep', 'keep', 'u1')).toBeNull()
  })
})
