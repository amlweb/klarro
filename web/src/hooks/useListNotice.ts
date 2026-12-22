import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { adLabel } from '../lib/format'
import type { AddedAdState, DeletedAdState } from '../lib/listState'

/**
 * The success message above the ad list ("Added: …", "Deleted: …") and the page heading ref.
 * The first message can come from another page in the router state (AddAdPage, AdDetailPage).
 */
export function useListNotice() {
  const location = useLocation()
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [notice, setNotice] = useState(() => {
    const state = location.state as (AddedAdState & DeletedAdState) | null
    if (state?.added) return `Added: ${adLabel(state.added)}`
    if (state?.deleted) return `Deleted: ${state.deleted.label}`
    return null
  })

  useEffect(() => {
    // Clear the history state, so a page refresh does not show the message again.
    // Keep the query string: it holds the tab and the filters.
    if (location.state) navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: null })
  }, [location.state, location.pathname, location.search, navigate])

  return {
    notice,
    headingRef,
    clearNotice: () => setNotice(null),
    /**
     * Shows a message. With `moveFocus`, keyboard focus goes to the heading: use it when the card
     * the user was working in disappears (deleted, moved to the other tab, hidden by a filter).
     */
    showNotice: (message: string, { moveFocus = false } = {}) => {
      setNotice(message)
      if (moveFocus) requestAnimationFrame(() => headingRef.current?.focus())
    },
  }
}
