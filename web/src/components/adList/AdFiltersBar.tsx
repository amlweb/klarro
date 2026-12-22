import { useRef } from 'react'
import { Box, Button, Checkbox, IconButton, InputAdornment, ListItemText, MenuItem, Stack, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined'
import { MIN_QUERY_LENGTH } from '../../lib/filterAds'
import { applicationStatusStyle } from '../../lib/applicationStatus'
import type { ApplicationStatus } from '../../lib/types'

interface Props {
  /** The text in the search box (may be shorter than MIN_QUERY_LENGTH). */
  query: string
  onQueryChange: (query: string) => void
  statuses: ApplicationStatus[]
  onStatusesChange: (statuses: ApplicationStatus[]) => void
  /** Statuses to offer. Empty = no status filter (e.g. on the Archived tab). */
  statusOptions: ApplicationStatus[]
  onClear: () => void
  canClear: boolean
}

/** Search box + status filter for the ad list. Controlled: the page owns the values. */
export default function AdFiltersBar({
  query,
  onQueryChange,
  statuses,
  onStatusesChange,
  statusOptions,
  onClear,
  canClear,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const typed = query.trim().length
  const tooShort = typed > 0 && typed < MIN_QUERY_LENGTH

  return (
    <Box component="section" aria-label="Search and filters" sx={{ mb: 1 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'flex-start' } }}>
        <TextField
          type="search"
          label="Search"
          placeholder="Company, job title, location, work mode or skill"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          inputRef={inputRef}
          helperText={tooShort ? `Type at least ${MIN_QUERY_LENGTH} characters to search.` : ' '}
          sx={{ flex: 1 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon aria-hidden />
                </InputAdornment>
              ),
              endAdornment: query ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    edge="end"
                    onClick={() => {
                      onQueryChange('')
                      // The X button disappears when the box is empty, so move focus back to the input.
                      inputRef.current?.focus()
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />

        {statusOptions.length > 0 && (
          <TextField
            select
            label="Status"
            value={statuses}
            onChange={(e) => {
              const value = e.target.value as unknown as ApplicationStatus[] | string
              onStatusesChange(typeof value === 'string' ? (value.split(',') as ApplicationStatus[]) : value)
            }}
            sx={{ minWidth: { sm: 220 } }}
            slotProps={{
              select: {
                multiple: true,
                displayEmpty: true,
                renderValue: (selected) => {
                  const list = selected as ApplicationStatus[]
                  if (list.length === 0) return 'All statuses'
                  return list.length === 1 ? applicationStatusStyle[list[0]].label : `${list.length} statuses`
                },
              },
              inputLabel: { shrink: true },
            }}
          >
            {statusOptions.map((s) => (
              <MenuItem key={s} value={s}>
                <Checkbox size="small" checked={statuses.includes(s)} sx={{ p: 0, mr: 1 }} />
                <ListItemText primary={applicationStatusStyle[s].label} />
              </MenuItem>
            ))}
          </TextField>
        )}

        {canClear && (
          <Button
            onClick={onClear}
            startIcon={<FilterAltOffOutlinedIcon />}
            color="inherit"
            sx={{ color: 'text.secondary', height: 56, flexShrink: 0, alignSelf: { xs: 'flex-start', sm: 'auto' } }}
          >
            Clear
          </Button>
        )}
      </Stack>
    </Box>
  )
}
