import { describe, expect, it } from 'vitest'
import { upcomingAnniversaries } from './anniversaries.js'

const now = new Date(2026, 11, 21) // 21 dic 2026

describe('recordatorios de aniversario', () => {
  it('lista los cumpleaños de los próximos días y deja fuera a los fallecidos', () => {
    const persons = [
      { id: 1, firstName: 'Ana', birthDate: '1990-12-25', isAlive: true },
      { id: 2, firstName: 'Luis', birthDate: '1950-12-24', isAlive: false },
      { id: 3, firstName: 'Eva', birthDate: '1985-06-01', isAlive: true },
    ]
    const list = upcomingAnniversaries({ persons, unions: [], days: 30, now })
    expect(list.map((item) => item.person.firstName)).toEqual(['Ana'])
    expect(list[0].inDays).toBe(4)
  })

  it('incluye los aniversarios de boda y ordena por cercanía', () => {
    const unions = [
      { id: 'u1', startDate: '2000-12-22' },
      { id: 'u2', startDate: '1990-01-15' },
    ]
    const list = upcomingAnniversaries({ persons: [], unions, days: 30, now })
    expect(list.map((item) => item.union.id)).toEqual(['u1', 'u2'])
    expect(list[0].inDays).toBe(1)
  })

  it('sin datos devuelve una lista vacía', () => {
    expect(upcomingAnniversaries({ now })).toEqual([])
  })
})
