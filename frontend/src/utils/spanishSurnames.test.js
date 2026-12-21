import { describe, expect, it } from 'vitest'
import { childSurnames, firstSurname } from './spanishSurnames.js'

describe('apellidos a la española', () => {
  it('el primer apellido sale de apellido1 o de la primera palabra de lastName', () => {
    expect(firstSurname({ apellido1: 'García', apellido2: 'López' })).toBe('García')
    expect(firstSurname({ lastName: 'García López' })).toBe('García')
    expect(firstSurname({ lastName: 'García' })).toBe('García')
    expect(firstSurname({})).toBe('')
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
