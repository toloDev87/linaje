import { isOnToday } from './birthday.js'

// La boda que cumple años hoy, o null. Solo cuenta un matrimonio con día exacto, sin fecha ni motivo de fin, y con los
// dos en vida: nadie quiere que la app le felicite una boda rota o a quien se ha quedado viudo.
export function weddingToday(person, unions = [], now = new Date()) {
  if (!person?.isAlive) return null
  return unions.find((union) => (
    union.unionType !== 'union'
    && !union.startDatePrecision
    && !union.endDate && !union.endYear && !union.endReason
    && union.partner?.isAlive
    && isOnToday(union.startDate, now)
    && Number(String(union.startDate).slice(0, 4)) < now.getFullYear()
  )) ?? null
}
