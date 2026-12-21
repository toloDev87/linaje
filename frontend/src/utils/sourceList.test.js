import { describe, expect, it } from 'vitest'
import { parseSourceList } from './sourceList.js'

describe('fuentes estructuradas', () => {
  it('convierte cada línea en título, tipo y referencia', () => {
    const list = parseSourceList('Registre des naissances de Limoges, acte n° 412\nJournal officiel, 12 mars 1950\nTémoignage de sa fille')
    expect(list).toHaveLength(3)
    expect(list[0]).toEqual({ title: 'Registre des naissances de Limoges', kind: 'registre', reference: 'acte n° 412' })
    expect(list[1].kind).toBe('presse')
    expect(list[2].kind).toBe('témoignage')
  })

  it('sin texto devuelve una lista vacía y no admite más de 50 líneas', () => {
    expect(parseSourceList('')).toEqual([])
    expect(parseSourceList(Array.from({ length: 60 }, (_, i) => `Ligne ${i}`).join('\n'))).toHaveLength(50)
  })
})
