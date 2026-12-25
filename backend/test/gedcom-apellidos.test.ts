import { describe, expect, it } from 'vitest'

import { readSurnames, surnameValue } from '../src/routes/gedcom'

describe('apellidos en GEDCOM', () => {
  it('lo que Linaje escribe se lee igual', () => {
    for (const [apellido1, apellido2] of [['García', 'López'], ['de la Cruz', null], [null, 'López']] as const) {
      expect(readSurnames(surnameValue(apellido1, apellido2), true)).toEqual({ apellido1, apellido2 })
    }
  })

  it('de otro programa solo se leen dos apellidos separados', () => {
    expect(readSurnames('García, López', false)).toEqual({ apellido1: 'García', apellido2: 'López' })
    expect(readSurnames('Dupont', false)).toEqual({ apellido1: null, apellido2: null })
    expect(readSurnames(undefined, false)).toEqual({ apellido1: null, apellido2: null })
  })
})
