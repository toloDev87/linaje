// Nombres de los vínculos de parentesco en español.
import { isHalfSibling, isStepSibling, kinshipFacts } from './facts.js'

const g = (sex, male, female, neutral) => (sex === 'male' ? male : sex === 'female' ? female : neutral)

// «Arrière-» del francés: antepasado, tatarabuelo, etc.
const generacion = (n, word) => `${word} de ${n}.ª generación`

const ORDINAL = { 2: 'segund', 3: 'tercer', 4: 'cuart' }
const conOrdinal = (sex, male, female, n) => g(sex, `${male} ${ORDINAL[n]}o`, `${female} ${ORDINAL[n]}a`, `${male}/a ${ORDINAL[n]}o/a`)

export default function nameEs(path) {
  const { ups, downs, hasSpouse, sex } = kinshipFacts(path)

  if (hasSpouse && ups === 0 && downs === 0) return g(sex, 'Cónyuge', 'Cónyuge', 'Cónyuge')
  if (isHalfSibling(path)) return g(sex, 'Medio hermano', 'Media hermana', 'Medio hermano/a')
  if (isStepSibling(path)) return g(sex, 'Hermanastro', 'Hermanastra', 'Hermanastro/a')

  if (hasSpouse) {
    const viaSpouseFirst = path.steps[0].move === 'spouse'
    if (ups === 1 && downs === 0) return viaSpouseFirst ? g(sex, 'Suegro', 'Suegra', 'Suegro/a') : g(sex, 'Padrastro', 'Madrastra', 'Padrastro/madrastra')
    if (ups === 0 && downs === 1) return viaSpouseFirst ? g(sex, 'Hijastro', 'Hijastra', 'Hijastro/a') : g(sex, 'Yerno', 'Nuera', 'Yerno/nuera')
    if (ups === 1 && downs === 1) return g(sex, 'Cuñado', 'Cuñada', 'Cuñado/a')
  }

  let label
  if (downs === 0 && ups > 0) {
    if (ups === 1) label = g(sex, 'Padre', 'Madre', 'Progenitor')
    else if (ups === 2) label = g(sex, 'Abuelo', 'Abuela', 'Abuelo/a')
    else if (ups === 3) label = g(sex, 'Bisabuelo', 'Bisabuela', 'Bisabuelo/a')
    else if (ups === 4) label = g(sex, 'Tatarabuelo', 'Tatarabuela', 'Tatarabuelo/a')
    else label = generacion(ups, g(sex, 'Antepasado', 'Antepasada', 'Antepasado/a'))
  } else if (ups === 0 && downs > 0) {
    if (downs === 1) label = g(sex, 'Hijo', 'Hija', 'Hijo/a')
    else if (downs === 2) label = g(sex, 'Nieto', 'Nieta', 'Nieto/a')
    else if (downs === 3) label = g(sex, 'Bisnieto', 'Bisnieta', 'Bisnieto/a')
    else if (downs === 4) label = g(sex, 'Tataranieto', 'Tataranieta', 'Tataranieto/a')
    else label = generacion(downs, g(sex, 'Descendiente', 'Descendiente', 'Descendiente'))
  } else if (ups === 1 && downs === 1) {
    label = g(sex, 'Hermano', 'Hermana', 'Hermano/a')
  } else if (downs === 1) {
    if (ups === 2) label = g(sex, 'Tío', 'Tía', 'Tío/a')
    else if (ups === 3) label = g(sex, 'Tío abuelo', 'Tía abuela', 'Tío/a abuelo/a')
    else if (ups === 4) label = g(sex, 'Tío bisabuelo', 'Tía bisabuela', 'Tío/a bisabuelo/a')
    else if (ups === 5) label = g(sex, 'Tío tatarabuelo', 'Tía tatarabuela', 'Tío/a tatarabuelo/a')
    else label = g(sex, 'Tío lejano', 'Tía lejana', 'Tío/a lejano/a')
  } else if (ups === 1) {
    if (downs === 2) label = g(sex, 'Sobrino', 'Sobrina', 'Sobrino/a')
    else if (downs === 3) label = g(sex, 'Sobrino nieto', 'Sobrina nieta', 'Sobrino/a nieto/a')
    else if (downs === 4) label = g(sex, 'Sobrino bisnieto', 'Sobrina bisnieta', 'Sobrino/a bisnieto/a')
    else if (downs === 5) label = g(sex, 'Sobrino tataranieto', 'Sobrina tataranieta', 'Sobrino/a tataranieto/a')
    else label = g(sex, 'Sobrino lejano', 'Sobrina lejana', 'Sobrino/a lejano/a')
  } else {
    const degree = Math.min(ups, downs) - 1
    const removed = Math.abs(ups - downs)
    if (degree === 1 && removed === 0) label = g(sex, 'Primo hermano', 'Prima hermana', 'Primo/a hermano/a')
    else if (removed === 0 && ORDINAL[degree]) label = conOrdinal(sex, 'Primo', 'Prima', degree)
    // El primo hermano de un progenitor es tío segundo; el hijo de un primo hermano, sobrino segundo
    else if (removed === 1 && ORDINAL[degree + 1]) label = ups > downs ? conOrdinal(sex, 'Tío', 'Tía', degree + 1) : conOrdinal(sex, 'Sobrino', 'Sobrina', degree + 1)
    else label = g(sex, 'Primo lejano', 'Prima lejana', 'Primo/a lejano/a')
  }

  return hasSpouse ? `${label} por afinidad` : label
}
