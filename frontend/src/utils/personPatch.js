// Los cambios de una ficha, traducidos a lo que espera la API. Es la única traducción: la usan el guardado directo,
// el borrador del modo edición y las propuestas de la familia, así que un campo nuevo se añade aquí una sola vez.

export function yearToIsoDate(value) {
  if (value === null || value === undefined || value === '') return null
  const raw = String(value).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const year = Number.parseInt(raw.slice(0, 4), 10)
  return Number.isFinite(year) ? `${String(year).padStart(4, '0')}-01-01` : null
}

const LIMITS = { birthLat: 90, birthLng: 180 }

// « 40,4168 » y « −3.70 » (signo menos tipográfico) valen; vacío es null y lo que no sea una coordenada, NaN
export function parseCoordinate(field, value) {
  const text = String(value ?? '').trim().replace(',', '.').replace('\u2212', '-')
  if (!text) return null
  const number = Number(text)
  return Math.abs(number) <= LIMITS[field] ? number : Number.NaN
}

export const hasInvalidCoordinate = (changes = {}) => (
  Object.keys(LIMITS).some((field) => field in changes && Number.isNaN(parseCoordinate(field, changes[field])))
)

const orNull = (value) => value || null
const trimmed = (value) => String(value ?? '').trim() || null
const name = (value) => value || ''

const FIELDS = [
  ['firstName', 'firstName', name],
  ['lastName', 'lastName', name],
  ['birthName', 'birthName', trimmed],
  ['apellido1', 'apellido1', trimmed],
  ['apellido2', 'apellido2', trimmed],
  ['nickname', 'nickname', trimmed],
  ['sex', 'sex', orNull],
  ['birthYear', 'birthDate', yearToIsoDate],
  ['deathYear', 'deathDate', yearToIsoDate],
  ['birthDatePrecision', 'birthDatePrecision', orNull],
  ['deathDatePrecision', 'deathDatePrecision', orNull],
  ['birthDateEnd', 'birthDateEnd', orNull],
  ['deathDateEnd', 'deathDateEnd', orNull],
  ['birthPlace', 'birthPlace', trimmed],
  ['deathPlace', 'deathPlace', trimmed],
  ['profession', 'profession', trimmed],
  ['region', 'region', trimmed],
  ['nationality', 'nationality', trimmed],
  ['note', 'notes', orNull],
  ['toVerify', 'toVerify', Boolean],
]

export function personPatch(changes) {
  const source = changes && typeof changes === 'object' ? changes : {}
  const patch = {}
  for (const [field, key, convert] of FIELDS) {
    if (Object.hasOwn(source, field)) patch[key] = convert(source[field])
  }
  for (const field of Object.keys(LIMITS)) {
    if (!Object.hasOwn(source, field)) continue
    const coordinate = parseCoordinate(field, source[field])
    if (!Number.isNaN(coordinate)) patch[field] = coordinate
  }
  if (Object.hasOwn(source, 'isAlive')) {
    if (source.isAlive === true) patch.deathDate = null
    patch.isDeceased = source.isAlive === false
  }
  return patch
}

const yearOf = (isoDate) => (isoDate ? Number(isoDate.slice(0, 4)) : null)

// La misma ficha en el navegador, antes de que el servidor la devuelva: ahí la nota se llama `note` y los años van aparte
export function localPersonPatch(changes) {
  const { notes, ...patch } = personPatch(changes)
  if (notes !== undefined) patch.note = notes
  if ('birthDate' in patch) patch.birthYear = yearOf(patch.birthDate)
  if ('deathDate' in patch) patch.deathYear = yearOf(patch.deathDate)
  if ('isDeceased' in patch) patch.isAlive = !patch.isDeceased
  return patch
}
