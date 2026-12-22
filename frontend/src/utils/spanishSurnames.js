// Apellidos a la española: el hijo recibe el primero del padre y el primero de la madre.
// `lastName` sigue siendo el nombre que se muestra; `apellido1` y `apellido2` guardan la estructura.

// Partículas que abren un apellido sin ser el apellido: « de la Cruz », « Le Gall », « San Martín », « von Berg »
const PARTICLES = new Set([
  'de', 'del', 'la', 'las', 'los', 'el', 'da', 'das', 'do', 'dos', 'di', 'della', 'san', 'santa', 'santo',
  'le', 'les', 'du', 'des', 'van', 'von', 'der', 'den', 'ter', 'mac', 'mc',
])

// El primer apellido de una persona: el suyo si ya está desglosado, si no el primero de lastName con sus partículas.
export function firstSurname(person) {
  const one = String(person?.apellido1 ?? '').trim()
  if (one) return one
  const words = String(person?.lastName ?? '').trim().split(/\s+/)
  const name = words.findIndex((word) => !PARTICLES.has(word.toLowerCase()))
  return (name === -1 ? words : words.slice(0, name + 1)).join(' ')
}

// La costumbre española solo se propone con la interfaz en español o si un progenitor ya lleva dos apellidos.
export function usesSpanishSurnames(parents = [], locale = '') {
  return parents.length > 0 && (locale === 'es' || parents.some((parent) => Boolean(parent?.apellido2)))
}

// Apellidos del hijo: primero el del padre, segundo el de la madre. Si falta uno, el otro ocupa su sitio.
export function childSurnames(father, mother) {
  const apellido1 = firstSurname(father) || firstSurname(mother)
  const apellido2 = firstSurname(father) ? firstSurname(mother) : ''
  return { apellido1, apellido2, lastName: [apellido1, apellido2].filter(Boolean).join(' ') }
}
