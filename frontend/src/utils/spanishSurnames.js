// Apellidos a la española: el hijo recibe el primero del padre y el primero de la madre.
// `lastName` sigue siendo el nombre que se muestra; `apellido1` y `apellido2` guardan la estructura.

// El primer apellido de una persona: el suyo si ya está desglosado, si no la primera palabra del suyo.
export function firstSurname(person) {
  const one = String(person?.apellido1 ?? '').trim()
  if (one) return one
  const full = String(person?.lastName ?? '').trim()
  return full ? full.split(/\s+/)[0] : ''
}

// Apellidos del hijo: primero el del padre, segundo el de la madre. Si falta uno, el otro ocupa su sitio.
export function childSurnames(father, mother) {
  const apellido1 = firstSurname(father) || firstSurname(mother)
  const apellido2 = firstSurname(father) ? firstSurname(mother) : ''
  return { apellido1, apellido2, lastName: [apellido1, apellido2].filter(Boolean).join(' ') }
}
