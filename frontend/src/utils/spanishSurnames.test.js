import { describe, expect, it } from 'vitest'
import { childSurnames, firstSurname, usesSpanishSurnames } from './spanishSurnames.js'

describe('apellidos a la española', () => {
  it('el primer apellido sale de apellido1 o de la primera palabra de lastName', () => {
    expect(firstSurname({ apellido1: 'García', apellido2: 'López' })).toBe('García')
    expect(firstSurname({ lastName: 'García López' })).toBe('García')
    expect(firstSurname({ lastName: 'García' })).toBe('García')
    expect(firstSurname({})).toBe('')
  })

  it('un apellido con partículas no se parte', () => {
    expect(firstSurname({ lastName: 'de la Cruz García' })).toBe('de la Cruz')
    expect(firstSurname({ lastName: 'San Martín López' })).toBe('San Martín')
    expect(firstSurname({ lastName: 'Le Gall' })).toBe('Le Gall')
    expect(firstSurname({ lastName: 'De' })).toBe('De')
    expect(childSurnames({ lastName: 'de la Cruz' }, { lastName: 'Le Gall' }).lastName).toBe('de la Cruz Le Gall')
  })

  it('solo se propone en español o cuando un progenitor lleva dos apellidos', () => {
    expect(usesSpanishSurnames([{ lastName: 'Dupont' }], 'fr')).toBe(false)
    expect(usesSpanishSurnames([{ lastName: 'Dupont', apellido1: 'Dupont' }], 'fr')).toBe(false)
    expect(usesSpanishSurnames([{ apellido1: 'García', apellido2: 'López' }], 'fr')).toBe(true)
    expect(usesSpanishSurnames([{ lastName: 'García' }], 'es')).toBe(true)
    expect(usesSpanishSurnames([], 'es')).toBe(false)
  })

  it('el hijo recibe el primero del padre y el primero de la madre', () => {
    const father = { apellido1: 'García', apellido2: 'Pérez' }
    const mother = { apellido1: 'López', apellido2: 'Martínez' }
    expect(childSurnames(father, mother)).toEqual({
      apellido1: 'García',
      apellido2: 'López',
      lastName: 'García López',
    })
  })

  it('sin madre, el apellido del padre ocupa el primer sitio', () => {
    expect(childSurnames({ lastName: 'García Pérez' }, null)).toEqual({
      apellido1: 'García',
      apellido2: '',
      lastName: 'García',
    })
    expect(childSurnames(null, { lastName: 'López' })).toEqual({
      apellido1: 'López',
      apellido2: '',
      lastName: 'López',
    })
  })
})
