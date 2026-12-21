// Recordatorios de aniversario: cumpleaños y aniversarios de boda de los próximos días.
// Se calcula sobre las personas y las uniones ya cargadas; no pide nada al servidor.

const parseDay = (value) => {
  const match = String(value ?? '').slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
}

// Días que faltan hasta el próximo 12 de marzo (0 = hoy)
function daysUntil(month, day, now) {
  const year = now.getFullYear()
  let next = new Date(year, month - 1, day)
  if (next < new Date(year, now.getMonth(), now.getDate())) next = new Date(year + 1, month - 1, day)
  return Math.round((next - new Date(year, now.getMonth(), now.getDate())) / 86400000)
}

/**
 * Cumpleaños y aniversarios de boda en los próximos `days` días.
 * @returns {Array<{ kind: 'birthday'|'wedding', person?: object, union?: object, month: number, day: number, inDays: number }>}
 */
export function upcomingAnniversaries({ persons = [], unions = [], days = 30, now = new Date() } = {}) {
  const out = []
  for (const person of persons) {
    if (person.ghost || person.isAlive === false || person.isDeceased || person.deathDate) continue
    if (person.birthDatePrecision) continue
    const parsed = parseDay(person.birthDate)
    if (!parsed) continue
    const inDays = daysUntil(parsed.month, parsed.day, now)
    if (inDays <= days) out.push({ kind: 'birthday', person, month: parsed.month, day: parsed.day, inDays })
  }
  for (const union of unions) {
    if (union.ghost) continue
    const parsed = parseDay(union.startDate)
    if (!parsed) continue
    const inDays = daysUntil(parsed.month, parsed.day, now)
    if (inDays <= days) out.push({ kind: 'wedding', union, month: parsed.month, day: parsed.day, inDays })
  }
  return out.sort((a, b) => a.inDays - b.inDays || a.month - b.month || a.day - b.day)
}
