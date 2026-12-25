import { describe, expect, it } from 'vitest'
import { familyPlaces, projectPlaces } from './familyMap.js'

describe('mapa de la familia', () => {
  it('agrupa las personas por coordenadas de nacimiento', () => {
    const persons = [
      { id: 1, birthPlace: 'Limoges', birthLat: 45.83, birthLng: 1.26 },
      { id: 2, birthPlace: 'Limoges', birthLat: 45.83, birthLng: 1.26 },
      { id: 3, birthPlace: 'París', birthLat: 48.85, birthLng: 2.35 },
      { id: 4, birthPlace: 'Sin coordenadas' },
    ]
    const places = familyPlaces(persons)
    expect(places).toHaveLength(2)
    expect(places[0].place).toBe('Limoges')
    expect(places[0].people).toHaveLength(2)
  })

  it('proyecta los puntos dentro del rectángulo', () => {
    const places = familyPlaces([
      { id: 1, birthPlace: 'A', birthLat: 45, birthLng: 1 },
      { id: 2, birthPlace: 'B', birthLat: 48, birthLng: 2 },
    ])
    const projected = projectPlaces(places, { width: 420, height: 280, padding: 24 })
    expect(projected).toHaveLength(2)
    for (const point of projected) {
      expect(point.x).toBeGreaterThanOrEqual(24)
      expect(point.x).toBeLessThanOrEqual(420 - 24)
      expect(point.y).toBeGreaterThanOrEqual(24)
      expect(point.y).toBeLessThanOrEqual(280 - 24)
    }
  })

  it('no deforma el mapa y centra un lugar único', () => {
    const [a, b, c] = projectPlaces([{ lat: 0, lng: 0 }, { lat: 0, lng: 10 }, { lat: 10, lng: 0 }])
    expect(Math.abs(a.y - c.y) / (b.x - a.x)).toBeCloseTo(1, 1)
    expect(projectPlaces([{ lat: 40.4, lng: -3.7 }])[0]).toMatchObject({ x: 210, y: 140 })
  })

  it('sin coordenadas devuelve una lista vacía', () => {
    expect(familyPlaces([{ id: 1, birthPlace: 'Limoges' }])).toEqual([])
    expect(projectPlaces([])).toEqual([])
    expect(familyPlaces([{ id: 1, birthLat: null, birthLng: null }, { id: 2, birthLat: 40.4, birthLng: null }])).toEqual([])
  })
})
