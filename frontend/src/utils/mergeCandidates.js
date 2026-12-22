import { sameNamePersons } from './duplicates.js'

function parentIndex(unions, filiations) {
  const unionById = new Map(unions.map((union) => [String(union.id), union]))
  const parents = new Map()
  for (const { childId, parentId, unionId } of filiations) {
    const union = unionId ? unionById.get(String(unionId)) : null
    const ids = (union ? [union.partner1Id, union.partner2Id] : [parentId]).filter((id) => id != null).map(String)
    parents.set(String(childId), [...(parents.get(String(childId)) ?? []), ...ids])
  }
  return parents
}

function ancestorsOf(id, parents) {
  const seen = new Set()
  const pending = [String(id)]
  while (pending.length > 0) {
    for (const parent of parents.get(pending.pop()) ?? []) {
      if (seen.has(parent)) continue
      seen.add(parent)
      pending.push(parent)
    }
  }
  return seen
}

// Las personas con el mismo nombre que podrían ser la misma: ni ella, ni su pareja, ni sus antepasados o descendientes
export function mergeCandidates(person, { persons = [], unions = [], filiations = [] } = {}) {
  const id = String(person.id)
  const parents = parentIndex(unions, filiations)
  const ancestors = ancestorsOf(id, parents)
  const partners = new Set(unions
    .filter((union) => String(union.partner1Id) === id || String(union.partner2Id) === id)
    .map((union) => String(String(union.partner1Id) === id ? union.partner2Id : union.partner1Id)))
  return sameNamePersons(persons, person.firstName, person.lastName).filter((candidate) => {
    const other = String(candidate.id)
    return other !== id && !partners.has(other) && !ancestors.has(other) && !ancestorsOf(other, parents).has(id)
  })
}

// Dos homónimos solo se distinguen por sus fechas o su lugar: « Jean Dupont (1890–1965, Limoges) »
export function mergeLabel(person, name) {
  const years = person.birthYear || person.deathYear ? `${person.birthYear || '?'}–${person.deathYear || (person.isAlive === false ? '?' : '')}` : ''
  const details = [years, person.birthPlace].filter(Boolean).join(', ')
  return details ? `${name} (${details})` : name
}
