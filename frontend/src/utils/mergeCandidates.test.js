import { describe, expect, it } from 'vitest'
import { mergeCandidates, mergeLabel } from './mergeCandidates.js'

const jean = (id, over = {}) => ({ id, firstName: 'Jean', lastName: 'Dupont', ...over })

describe('candidatos a la fusión', () => {
  it('descarta a la propia persona sin limitar la lista a tres', () => {
    const persons = [1, 2, 3, 4, 5].map((id) => jean(id))
    expect(mergeCandidates(persons[4], { persons }).map((p) => p.id)).toEqual([1, 2, 3, 4])
  })

  it('padre, abuelo, nieto y pareja con el mismo nombre no son duplicados', () => {
    const persons = [jean(1), jean(2), jean(3), jean(4), jean(5)]
    const unions = [{ id: 'u1', partner1Id: 1, partner2Id: 4 }]
    const filiations = [{ childId: 2, unionId: 'u1' }, { childId: 3, parentId: 2 }]
    const ids = (person) => mergeCandidates(person, { persons, unions, filiations }).map((p) => p.id)
    expect(ids(persons[0])).toEqual([5])
    expect(ids(persons[2])).toEqual([5])
    expect(ids(persons[4])).toEqual([1, 2, 3, 4])
  })

  it('la etiqueta distingue a los homónimos por fechas y lugar', () => {
    expect(mergeLabel(jean(1, { birthYear: 1890, deathYear: 1965, birthPlace: 'Limoges' }), 'Jean Dupont')).toBe('Jean Dupont (1890–1965, Limoges)')
    expect(mergeLabel(jean(2, { birthYear: 1950, isAlive: true }), 'Jean Dupont')).toBe('Jean Dupont (1950–)')
    expect(mergeLabel(jean(3), 'Jean Dupont')).toBe('Jean Dupont')
  })
})
