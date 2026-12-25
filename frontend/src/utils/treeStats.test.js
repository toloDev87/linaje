import { describe, expect, it } from 'vitest'
import { treeStats } from './treeStats.js'

describe('estadísticas del árbol', () => {
  it('cuenta personas, vivas, uniones y filiaciones sin los fantasmas', () => {
    const persons = [
      { id: 1, lastName: 'García', birthYear: 1890, isAlive: false },
      { id: 2, lastName: 'García', birthYear: 1920, isAlive: true },
      { id: 3, lastName: 'López', birthYear: 1950, isAlive: true },
      { id: 4, lastName: 'García', ghost: true },
    ]
    const stats = treeStats(persons, [{ id: 'u1' }], [{ id: 'f1' }, { id: 'f2' }])
    expect(stats.people).toBe(3)
    expect(stats.living).toBe(2)
    expect(stats.unions).toBe(1)
    expect(stats.filiations).toBe(2)
    expect(stats.earliestBirth).toBe(1890)
    expect(stats.latestBirth).toBe(1950)
    expect(stats.topSurnames[0]).toEqual(['García', 2])
  })

  it('no cuenta como vivo a quien nació hace más de un siglo, y agrupa por el primer apellido', () => {
    const stats = treeStats([
      { id: 1, lastName: 'García López', apellido1: 'García', birthDate: '1850-01-01', isAlive: true },
      { id: 2, lastName: 'García Ruiz', apellido1: 'García', isAlive: true },
    ])
    expect(stats.living).toBe(1)
    expect(stats.topSurnames).toEqual([['García', 2]])
  })

  it('sin personas no revienta y devuelve ceros', () => {
    const stats = treeStats([], [], [])
    expect(stats.people).toBe(0)
    expect(stats.living).toBe(0)
    expect(stats.earliestBirth).toBeNull()
    expect(stats.topSurnames).toEqual([])
  })
})
