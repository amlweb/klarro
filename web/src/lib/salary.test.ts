import { describe, expect, it } from 'vitest'
import { formatSalary, parseAmount } from './salary'

describe('parseAmount', () => {
  it('treats an empty field as "no value"', () => {
    expect(parseAmount('')).toBeNull()
    expect(parseAmount('   ')).toBeNull()
  })

  it.each([
    ['15000', 15000],
    ['15 000', 15000],
    ['15,000', 15000],
    ['15.000', 15000],
    ['1,500,000', 1500000],
  ])('reads "%s" as thousands: %d', (text, expected) => {
    expect(parseAmount(text)).toBe(expected)
  })

  it.each([
    ['37,50', 37.5],
    ['37.5', 37.5],
    ['1,5', 1.5],
  ])('reads "%s" as a decimal: %d', (text, expected) => {
    expect(parseAmount(text)).toBe(expected)
  })

  it('rejects text and negative numbers', () => {
    expect(parseAmount('abc')).toBeUndefined()
    expect(parseAmount('-5')).toBeUndefined()
  })
})

describe('formatSalary', () => {
  const salary = (min: number | null, max: number | null, currency: string | null, period: string | null) =>
    formatSalary({ salary_min: min, salary_max: max, salary_currency: currency, salary_period: period })

  it('shows a range with the currency and period', () => {
    expect(salary(15000, 20000, 'PLN', 'month')).toBe('15,000 – 20,000 PLN / month')
  })

  it('sorts a swapped range', () => {
    expect(salary(20000, 15000, 'PLN', null)).toBe('15,000 – 20,000 PLN')
  })

  it('handles one end of the range', () => {
    expect(salary(15000, null, 'PLN', 'year')).toBe('From 15,000 PLN / year')
    expect(salary(null, 37.5, 'EUR', 'hour')).toBe('Up to 37.5 EUR / hour')
    expect(salary(9000, 9000, 'PLN', 'month')).toBe('9,000 PLN / month')
  })

  it('leaves out an unknown period', () => {
    expect(salary(100, 100, null, 'week')).toBe('100')
  })

  it('returns null when there is no salary', () => {
    expect(salary(null, null, 'PLN', 'month')).toBeNull()
  })
})
