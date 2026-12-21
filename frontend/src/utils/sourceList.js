// Fuentes estructuradas por hecho: una línea del texto de fuentes se convierte en
// { title, kind, reference }. El texto libre se sigue guardando en `sources`.

const KINDS = [
  { kind: 'registre', words: ['registre', 'registro', 'register', 'acte', 'acta', 'état civil', 'estado civil'] },
  { kind: 'archive', words: ['archive', 'archivo', 'archives'] },
  { kind: 'presse', words: ['journal', 'presse', 'prensa', 'newspaper'] },
  { kind: 'témoignage', words: ['témoignage', 'testimonio', 'témoin'] },
  { kind: 'livre', words: ['livre', 'libro', 'book'] },
]

function kindOf(line) {
  const folded = line.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const found = KINDS.find((entry) => entry.words.some((word) => folded.includes(word.normalize('NFD').replace(/\p{M}/gu, ''))))
  return found ? found.kind : null
}

/**
 * Convierte el texto de fuentes (una por línea) en una lista estructurada.
 * @returns {Array<{ title: string, kind: string|null, reference: string|null }>}
 */
export function parseSourceList(text) {
  return String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 50)
    .map((line) => {
      // « Registre des naissances de Limoges, acte n° 412 » → título y referencia tras la coma
      const comma = line.indexOf(',')
      const title = comma > 0 ? line.slice(0, comma).trim() : line
      const reference = comma > 0 ? line.slice(comma + 1).trim() : null
      return { title: title.slice(0, 200), kind: kindOf(line), reference: reference ? reference.slice(0, 300) : null }
    })
}
