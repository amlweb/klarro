import { describe, expect, it } from 'vitest'
import { listUrlFrom } from './listState'

describe('listUrlFrom', () => {
  it('returns the list URL with its tab, search and filter', () => {
    expect(listUrlFrom({ listUrl: '/ads?view=archived&q=react' })).toBe('/ads?view=archived&q=react')
    expect(listUrlFrom({ listUrl: '/ads' })).toBe('/ads')
  })

  it('falls back to /ads when there is no state', () => {
    expect(listUrlFrom(null)).toBe('/ads')
    expect(listUrlFrom(undefined)).toBe('/ads')
    expect(listUrlFrom({ listUrl: 42 })).toBe('/ads')
  })

  it('never returns another site or another page', () => {
    expect(listUrlFrom({ listUrl: 'https://evil.example' })).toBe('/ads')
    expect(listUrlFrom({ listUrl: '//evil.example' })).toBe('/ads')
    expect(listUrlFrom({ listUrl: '/ads/123' })).toBe('/ads')
    expect(listUrlFrom({ listUrl: '/adsXYZ' })).toBe('/ads')
  })
})
