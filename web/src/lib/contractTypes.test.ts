import { describe, expect, it } from 'vitest'
import { uniqueItems } from './contractTypes'

describe('uniqueItems', () => {
  it('trims, drops empty items and repeats (ignoring case), keeping the first spelling', () => {
    expect(uniqueItems(['B2B', ' b2b ', '', '  ', 'UoP'])).toEqual(['B2B', 'UoP'])
  })
})
