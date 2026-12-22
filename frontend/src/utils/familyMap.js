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

// Proyección Mercator sencilla a un rectángulo, para pintar los puntos en un SVG.
export function projectPlaces(places, { width = 420, height = 280, padding = 24 } = {}) {
  if (places.length === 0) return []
  const latOf = (lat) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360))
  const xs = places.map((place) => place.lng)
  const ys = places.map((place) => latOf(place.lat))
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const spanX = Math.max(0.0001, maxX - minX)
  const spanY = Math.max(0.0001, maxY - minY)
  return places.map((place) => ({
    ...place,
    x: padding + ((place.lng - minX) / spanX) * (width - padding * 2),
    y: height - padding - ((latOf(place.lat) - minY) / spanY) * (height - padding * 2),
  }))
}
