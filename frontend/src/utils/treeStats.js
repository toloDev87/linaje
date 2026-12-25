// Estadísticas del árbol: cuántas personas, cuántas vivas, generaciones y apellidos más frecuentes.
// Se calcula sobre las personas y las uniones ya cargadas; no pide nada al servidor.

import { isLiving } from './familyAsk.js'

const yearOf = (value) => {
  const match = String(value ?? '').match(/^(\d{4})/)
  return match ? Number(match[1]) : null
}

export function treeStats(persons = [], unions = [], filiations = []) {
  const people = persons.filter((person) => !person.ghost)
  const living = people.filter((person) => isLiving(person))
  const years = people.map((person) => yearOf(person.birthYear ?? person.birthDate)).filter((year) => year !== null)
  const surnames = new Map()
  for (const person of people) {
    const name = String(person.apellido1 || person.lastName || '').trim()
    if (!name) continue
    surnames.set(name, (surnames.get(name) ?? 0) + 1)
  }
  const topSurnames = [...surnames.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5)
  return {
    people: people.length,
    living: living.length,
    unions: unions.length,
    filiations: filiations.length,
    earliestBirth: years.length ? Math.min(...years) : null,
    latestBirth: years.length ? Math.max(...years) : null,
    topSurnames,
  }
}
