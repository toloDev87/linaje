import { describe, expect, it } from 'vitest'
import { hasInvalidCoordinate, localPersonPatch, parseCoordinate, personPatch } from './personPatch.js'

describe('cambios de una ficha', () => {
  it('traduce todos los campos editables y deja fuera los que no cambian', () => {
    expect(personPatch({
      firstName: 'Ana', lastName: '', birthName: ' Ruiz ', apellido1: 'García', apellido2: ' ', nickname: '', sex: 'female',
      birthYear: '1950', birthDatePrecision: 'about', birthPlace: ' Madrid ', birthLat: '40,4168', birthLng: '-3.7', note: 'Hola', toVerify: 1,
    })).toEqual({
      firstName: 'Ana', lastName: '', birthName: 'Ruiz', apellido1: 'García', apellido2: null, nickname: null, sex: 'female',
      birthDate: '1950-01-01', birthDatePrecision: 'about', birthPlace: 'Madrid', birthLat: 40.4168, birthLng: -3.7, notes: 'Hola', toVerify: true,
    })
    expect(personPatch({})).toEqual({})
    expect(personPatch(null)).toEqual({})
  })

  it('volver a poner en vida borra la fecha de fallecimiento', () => {
    expect(personPatch({ deathYear: '2001-02-03', isAlive: true })).toEqual({ deathDate: null, isDeceased: false })
    expect(personPatch({ deathYear: '2001-02-03', isAlive: false })).toEqual({ deathDate: '2001-02-03', isDeceased: true })
  })

  it('acepta la coma y el signo menos tipográfico, y nunca borra una coordenada mal escrita', () => {
    expect(parseCoordinate('birthLat', '40,4')).toBe(40.4)
    expect(parseCoordinate('birthLng', '\u22123.70')).toBe(-3.7)
    expect(parseCoordinate('birthLat', ' ')).toBeNull()
    for (const value of ['cuarenta', '91', '40,4, -3,7']) {
      expect(parseCoordinate('birthLat', value)).toBeNaN()
      expect(hasInvalidCoordinate({ birthLat: value })).toBe(true)
      expect(personPatch({ birthLat: value })).toEqual({})
    }
    expect(personPatch({ birthLat: '', birthLng: null })).toEqual({ birthLat: null, birthLng: null })
    expect(hasInvalidCoordinate({ birthLat: '', birthLng: '-179,9', firstName: 'Ana' })).toBe(false)
  })

  it('la ficha local lleva la nota y los años con sus nombres del navegador', () => {
    expect(localPersonPatch({ note: 'Hola', birthYear: '1950-03-02', isAlive: true })).toEqual({
      note: 'Hola', birthDate: '1950-03-02', birthYear: 1950, deathDate: null, deathYear: null, isAlive: true, isDeceased: false,
    })
  })
})
