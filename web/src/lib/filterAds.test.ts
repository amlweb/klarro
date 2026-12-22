import { describe, expect, it } from 'vitest'
import {
  EMPTY_FILTERS,
  filterAds,
  filtersFromParams,
  filtersToParams,
  hasActiveFilters,
  isSearching,
  normalize,
  type AdFilters,
} from './filterAds'
import { makeAd } from '../test/makeAd'

const ads = [
  makeAd({
    id: '1',
    company: 'Acme',
    title: 'Senior Frontend Developer',
    location: 'Kraków',
    work_mode: 'hybrid',
    tech_requirements: ['React', 'TypeScript'],
    application_status: 'applied',
  }),
  makeAd({
    id: '2',
    company: 'Łódź Soft',
    title: 'Backend Engineer',
    location: 'Łódź',
    work_mode: 'remote',
    contract_types: ['B2B'],
    tech_requirements: ['Node.js'],
    nice_to_have: ['React'],
  }),
  makeAd({
    id: '3',
    company: 'Globex',
    title: 'QA',
    location: 'Warszawa',
    work_mode: 'onsite',
    tech_requirements: ['Playwright'],
    application_status: 'rejected',
    seniority: 'senior',
  }),
]

/** The ids of the ads that match, e.g. "1,3". */
const ids = (filters: Partial<AdFilters>) =>
  filterAds(ads, { ...EMPTY_FILTERS, ...filters })
    .map((a) => a.id)
    .join(',')

describe('normalize', () => {
  it('lower-cases and removes Polish accents', () => {
    expect(normalize('ŁÓDŹ Kraków')).toBe('lodz krakow')
  })
})

describe('search', () => {
  it('shows every ad with no filters', () => {
    expect(ids({})).toBe('1,2,3')
  })

  it('starts at 3 characters', () => {
    expect(isSearching('ac')).toBe(false)
    expect(ids({ query: 'ac' })).toBe('1,2,3')
    expect(ids({ query: 'acm' })).toBe('1')
  })

  it('ignores accents and case', () => {
    expect(ids({ query: 'krakow' })).toBe('1')
    expect(ids({ query: 'lodz' })).toBe('2')
    expect(ids({ query: 'FRONTEND' })).toBe('1')
  })

  it('needs every word to match', () => {
    expect(ids({ query: 'senior react' })).toBe('1')
  })

  it('looks in required and nice-to-have skills', () => {
    expect(ids({ query: 'react' })).toBe('1,2')
  })

  it('finds the work mode by its label or value', () => {
    expect(ids({ query: 'remote' })).toBe('2')
    expect(ids({ query: 'on-site' })).toBe('3')
    expect(ids({ query: 'onsite' })).toBe('3')
  })

  it('looks in location and contract types', () => {
    expect(ids({ query: 'warszawa' })).toBe('3')
    expect(ids({ query: 'b2b' })).toBe('2')
  })

  it('does not look in seniority (it is not shown anywhere)', () => {
    // Ad 3 has seniority "senior" but no "senior" in its visible fields.
    expect(ids({ query: 'senior' })).toBe('1')
  })
})

describe('status filter', () => {
  it('keeps ads with any of the chosen statuses', () => {
    expect(ids({ statuses: ['rejected'] })).toBe('3')
    expect(ids({ statuses: ['applied', 'rejected'] })).toBe('1,3')
  })

  it('combines with the search', () => {
    expect(ids({ query: 'react', statuses: ['new'] })).toBe('2')
  })

  it('counts as active when a search or a status is set', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false)
    expect(hasActiveFilters({ query: 'ab', statuses: [] })).toBe(false)
    expect(hasActiveFilters({ query: 'abc', statuses: [] })).toBe(true)
    expect(hasActiveFilters({ query: '', statuses: ['new'] })).toBe(true)
  })
})

describe('filters in the URL', () => {
  it('keeps the other keys, such as view', () => {
    const params = filtersToParams(new URLSearchParams('view=archived'), {
      query: 'react',
      statuses: ['applied', 'waiting'],
    })
    expect(params.get('view')).toBe('archived')
    expect(filtersFromParams(params)).toEqual({ query: 'react', statuses: ['applied', 'waiting'] })
  })

  it('removes the keys when the filters are cleared', () => {
    const params = filtersToParams(new URLSearchParams('view=archived&q=react&status=new'), EMPTY_FILTERS)
    expect(params.toString()).toBe('view=archived')
  })

  it('ignores unknown statuses', () => {
    expect(filtersFromParams(new URLSearchParams('status=x&status=new')).statuses).toEqual(['new'])
  })
})
