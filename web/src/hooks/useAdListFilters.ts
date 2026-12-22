import { useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  EMPTY_FILTERS,
  filterAds,
  filtersFromParams,
  filtersToParams,
  hasActiveFilters,
  type AdFilters,
} from '../lib/filterAds'
import { APPLICATION_STATUSES } from '../lib/applicationStatus'
import type { ApplicationStatus, JobAd } from '../lib/types'

export type ListView = 'active' | 'archived'

/**
 * The tab, the search and the status filter of the ad list, all kept in the URL
 * (`view`, `q`, `status`), so they survive a refresh and going to Details and back.
 * Every change keeps the URL's other keys.
 */
export function useAdListFilters(ads: JobAd[]) {
  const [searchParams, setSearchParams] = useSearchParams()

  // Which tab is open (?view=archived).
  const view: ListView = searchParams.get('view') === 'archived' ? 'archived' : 'active'
  const archivedCount = ads.filter((a) => a.application_status === 'archived').length
  const activeCount = ads.length - archivedCount
  const tabAds = ads.filter((a) => (a.application_status === 'archived') === (view === 'archived'))

  // The search text also has its own state, so typing stays smooth; the URL is updated on every key.
  const urlFilters = filtersFromParams(searchParams)
  const [query, setQuery] = useState(urlFilters.query)
  // If the URL changes from outside (the logo link, Back/Forward), follow it.
  // This is React's "adjust state while rendering" pattern, so no effect is needed.
  const [lastUrlQuery, setLastUrlQuery] = useState(urlFilters.query)
  if (urlFilters.query !== lastUrlQuery) {
    setLastUrlQuery(urlFilters.query)
    setQuery(urlFilters.query)
  }

  // The status filter applies on the Active tab only, and only to statuses offered there
  // (a URL like ?status=archived would otherwise hide everything with no way to untick it).
  const statusOptions: ApplicationStatus[] =
    view === 'archived' ? [] : APPLICATION_STATUSES.filter((s) => s !== 'archived')
  const filters: AdFilters = {
    ...urlFilters,
    query,
    statuses: urlFilters.statuses.filter((s) => statusOptions.includes(s)),
  }

  const writeFilters = (next: AdFilters) => setSearchParams(filtersToParams(searchParams, next), { replace: true })

  return {
    view,
    activeCount,
    archivedCount,
    /** The ads on the open tab, before search and filter. */
    tabAds,
    /** The ads on the open tab that match the search and filter. */
    visibleAds: filterAds(tabAds, filters),
    query,
    statuses: filters.statuses,
    statusOptions,
    /** True when the search or the status filter hides some ads. */
    filtering: hasActiveFilters(filters),
    /** Would this ad be shown with the current search and filter? */
    matches: (ad: JobAd) => filterAds([ad], filters).length > 0,

    changeQuery: (value: string) => {
      setQuery(value)
      setLastUrlQuery(value)
      writeFilters({ ...filters, query: value })
    },
    changeStatuses: (statuses: ApplicationStatus[]) => writeFilters({ ...filters, statuses }),
    clearFilters: () => {
      setQuery('')
      setLastUrlQuery('')
      writeFilters(EMPTY_FILTERS)
    },
    changeView: (next: ListView) => {
      const params = new URLSearchParams(searchParams)
      if (next === 'archived') params.set('view', 'archived')
      else params.delete('view')
      // Status filters belong to the Active tab; drop them when switching.
      params.delete('status')
      setSearchParams(params)
    },
  }
}
