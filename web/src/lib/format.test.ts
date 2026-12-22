import { describe, expect, it } from 'vitest'
import { adLabel, formatDuration } from './format'

describe('formatDuration', () => {
  const start = '2026-12-01T10:00:00Z'

  it.each([
    ['2026-12-01T10:40:00Z', 'less than an hour'],
    ['2026-12-01T11:10:00Z', '1 hour'],
    ['2026-12-01T15:00:00Z', '5 hours'],
    ['2026-12-02T12:00:00Z', '1 day'],
    ['2026-12-04T10:00:00Z', '3 days'],
  ])('from 10:00 to %s is "%s"', (end, expected) => {
    expect(formatDuration(start, end)).toBe(expected)
  })
})

describe('adLabel', () => {
  it('uses the title and the company', () => {
    expect(adLabel({ title: 'Frontend Developer', company: 'Acme' })).toBe('Frontend Developer at Acme')
  })

  it('falls back to whatever is known, never empty', () => {
    expect(adLabel({ title: null, company: 'Acme' })).toBe('Acme')
    expect(adLabel({ title: 'QA', company: null })).toBe('QA')
    expect(adLabel({ title: null, company: null, source_url: 'https://jobs.example/1' })).toBe(
      'https://jobs.example/1',
    )
    expect(adLabel({ title: null, company: null })).toBe('Untitled ad')
  })
})
