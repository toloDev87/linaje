import { describe, expect, it, vi } from 'vitest'
import { mergePersonInto } from '../src/lib/merge-person.js'

describe('fusión de dos personas duplicadas', () => {
  it('no toca nada si una de las dos no existe o son la misma', async () => {
    const db = {
      person: {
        findFirst: vi.fn(async ({ where }: { where: { id: string } }) => (where.id === 'keep' ? { id: 'keep' } : null)),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
    }
    expect(await mergePersonInto(db as never, 't1', 'keep', 'drop', 'u1')).toBeNull()
    expect(await mergePersonInto(db as never, 't1', 'keep', 'keep', 'u1')).toBeNull()
    expect(db.person.update).not.toHaveBeenCalled()
    expect(db.person.updateMany).not.toHaveBeenCalled()
  })
})
