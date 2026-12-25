import { describe, expect, it } from 'vitest'
import { weddingToday } from './anniversaries.js'

const now = new Date(2026, 5, 12)
const ana = { id: 'ana', isAlive: true }
const luis = { id: 'luis', isAlive: true }
const boda = (over = {}) => ({ id: 'u1', unionType: 'mariage', startDate: '1990-06-12', partner: luis, ...over })

describe('aniversario de boda', () => {
  it('reconoce la boda del día', () => {
    expect(weddingToday(ana, [boda({ id: 'otra', startDate: '1980-01-15' }), boda()], now)?.id).toBe('u1')
  })

  it('calla ante otro día, el día de la boda, una fecha aproximada o una pareja sin casar', () => {
    for (const over of [{ startDate: '1990-06-13' }, { startDate: '2026-06-12' }, { startDatePrecision: 'about' }, { unionType: 'union' }, { startDate: null }]) {
      expect(weddingToday(ana, [boda(over)], now)).toBeNull()
    }
  })

  it('una fecha de solo el año, guardada como 1 de enero, no es un aniversario', () => {
    expect(weddingToday(ana, [boda({ startDate: '1990-01-01' })], new Date(2026, 0, 1))).toBeNull()
  })

  it('calla si la unión terminó o si uno de los dos ha muerto', () => {
    for (const over of [{ endYear: 2001 }, { endDate: '2001-03-04' }, { endReason: 'divorce' }, { partner: { id: 'luis', isAlive: false } }, { partner: null }]) {
      expect(weddingToday(ana, [boda(over)], now)).toBeNull()
    }
    expect(weddingToday({ id: 'ana', isAlive: false }, [boda()], now)).toBeNull()
  })

  it('una boda del 29 de febrero se celebra el 28 en los años no bisiestos', () => {
    expect(weddingToday(ana, [boda({ startDate: '1992-02-29' })], new Date(2026, 1, 28))?.id).toBe('u1')
    expect(weddingToday(ana, [boda({ startDate: '1992-02-29' })], new Date(2028, 1, 28))).toBeNull()
  })
})
