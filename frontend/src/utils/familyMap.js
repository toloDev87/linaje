// Mapa de la familia: los lugares de nacimiento con coordenadas, agrupados por sitio.
// Se calcula sobre las personas ya cargadas; no pide nada al servidor.

// Number(null) vale 0: sin esta comprobación, quien no tiene coordenadas caería en el golfo de Guinea
const hasValue = (value) => value !== null && value !== undefined && value !== ''

/**
 * Agrupa las personas por coordenadas de nacimiento.
 * @returns {Array<{ lat: number, lng: number, place: string, people: Array<object> }>}
 */
export function familyPlaces(persons = []) {
  const groups = new Map()
  for (const person of persons) {
    if (person.ghost || !hasValue(person.birthLat) || !hasValue(person.birthLng)) continue
    const lat = Number(person.birthLat)
    const lng = Number(person.birthLng)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) continue
    const key = `${lat.toFixed(4)},${lng.toFixed(4)}`
    const group = groups.get(key) ?? { lat, lng, place: String(person.birthPlace ?? '').trim(), people: [] }
    group.people.push(person)
    if (!group.place && person.birthPlace) group.place = String(person.birthPlace).trim()
    groups.set(key, group)
  }
  return [...groups.values()].sort((a, b) => b.people.length - a.people.length)
}

// Proyección Mercator a un rectángulo, centrada y con la misma escala a lo ancho y a lo alto, para no deformar el mapa.
export function projectPlaces(places, { width = 420, height = 280, padding = 24 } = {}) {
  if (places.length === 0) return []
  const project = ({ lat, lng }) => ({
    x: (lng * Math.PI) / 180,
    y: Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360)),
  })
  const points = places.map(project)
  const range = (values) => ({ min: Math.min(...values), max: Math.max(...values) })
  const xs = range(points.map((point) => point.x))
  const ys = range(points.map((point) => point.y))
  const scale = Math.min((width - padding * 2) / (xs.max - xs.min), (height - padding * 2) / (ys.max - ys.min))
  const zoom = Number.isFinite(scale) ? scale : 0
  return places.map((place, index) => ({
    ...place,
    x: width / 2 + (points[index].x - (xs.min + xs.max) / 2) * zoom,
    y: height / 2 - (points[index].y - (ys.min + ys.max) / 2) * zoom,
  }))
}
