import { useState, type FormEvent } from 'react'
import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { updateJobAdDetails } from '../lib/jobs'
import type { JobAd, WorkMode } from '../lib/types'

const WORK_MODES: { value: WorkMode; label: string }[] = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
  { value: 'unknown', label: 'Not mentioned' },
]

const PERIODS = [
  { value: 'hour', label: 'per hour' },
  { value: 'day', label: 'per day' },
  { value: 'month', label: 'per month' },
  { value: 'year', label: 'per year' },
]

/** The same short forms the extraction uses; the user can also type their own. */
const CONTRACT_SUGGESTIONS = ['UoP', 'B2B', 'UZ', 'UoD']

/**
 * '' means "no value". Returns undefined when the text is not a valid amount.
 * "15 000", "15,000" and "15.000" are thousands (the app itself shows "15,000"); "37,50" and "37.5" are decimals.
 */
function parseAmount(text: string): number | null | undefined {
  let clean = text.replace(/\s/g, '')
  if (clean === '') return null
  clean = /^\d{1,3}([.,]\d{3})+$/.test(clean) ? clean.replace(/[.,]/g, '') : clean.replace(',', '.')
  const value = Number(clean)
  return Number.isFinite(value) && value >= 0 ? value : undefined
}

/** Trims the items and drops empty ones and repeats (ignoring case). */
function uniqueItems(items: string[]) {
  const seen = new Set<string>()
  const result: string[] = []
  for (const raw of items) {
    const item = raw.trim()
    if (item && !seen.has(item.toLowerCase())) {
      seen.add(item.toLowerCase())
      result.push(item)
    }
  }
  return result
}

interface Props {
  ad: JobAd
  onClose: () => void
  onSaved: (ad: JobAd) => void
}

/**
 * One form for everything in the "Offer" card: salary, work mode, contract types and location.
 * The AI can get them wrong, so the user corrects them here.
 * Render it only while it is open, so the form starts from the ad's current values each time.
 */
export default function EditOfferDialog({ ad, onClose, onSaved }: Props) {
  const [salaryMin, setSalaryMin] = useState(ad.salary_min?.toString() ?? '')
  const [salaryMax, setSalaryMax] = useState(ad.salary_max?.toString() ?? '')
  const [currency, setCurrency] = useState(ad.salary_currency ?? '')
  const [period, setPeriod] = useState(ad.salary_period ?? '')
  const [workMode, setWorkMode] = useState<WorkMode>(ad.work_mode ?? 'unknown')
  const [contracts, setContracts] = useState<string[]>(ad.contract_types)
  // Text typed in the contract box but not yet confirmed with Enter. It is saved too.
  const [contractInput, setContractInput] = useState('')
  const [location, setLocation] = useState(ad.location ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const min = parseAmount(salaryMin)
  const max = parseAmount(salaryMax)
  const minError = min === undefined ? 'Enter a number, e.g. 15000' : null
  const maxError =
    max === undefined
      ? 'Enter a number, e.g. 20000'
      : min != null && max != null && min > max
        ? 'Must be at least the "From" amount'
        : null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (minError || maxError || min === undefined || max === undefined) return
    setSaving(true)
    setError(null)
    try {
      const updated = await updateJobAdDetails(ad.id, {
        salary_min: min,
        salary_max: max,
        salary_currency: currency.trim().toUpperCase() || null,
        salary_period: period || null,
        work_mode: workMode,
        contract_types: uniqueItems([...contracts, contractInput]),
        location: location.trim() || null,
      })
      onSaved(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the changes.')
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="edit-offer-title"
      slotProps={{ paper: { component: 'form', onSubmit: handleSubmit } }}
    >
      <DialogTitle id="edit-offer-title">Edit offer</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ pt: 1 }}>
          <Stack component="fieldset" spacing={2} sx={{ border: 0, p: 0, m: 0 }}>
            <Typography component="legend" variant="subtitle2" sx={{ mb: 1 }}>
              Salary
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="From"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                error={Boolean(minError)}
                helperText={minError}
                autoFocus
                fullWidth
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              />
              <TextField
                label="To"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                error={Boolean(maxError)}
                helperText={maxError}
                fullWidth
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="PLN"
                fullWidth
                slotProps={{ htmlInput: { maxLength: 10 } }}
              />
              <TextField select label="Per" value={period} onChange={(e) => setPeriod(e.target.value)} fullWidth>
                <MenuItem value="">
                  <em>Not set</em>
                </MenuItem>
                {PERIODS.map((p) => (
                  <MenuItem key={p.value} value={p.value}>
                    {p.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Leave both amounts empty if the ad has no salary.
            </Typography>
          </Stack>

          <TextField
            select
            label="Work mode"
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value as WorkMode)}
          >
            {WORK_MODES.map((m) => (
              <MenuItem key={m.value} value={m.value}>
                {m.label}
              </MenuItem>
            ))}
          </TextField>

          <Autocomplete
            multiple
            freeSolo
            options={CONTRACT_SUGGESTIONS}
            value={contracts}
            onChange={(_, value) => setContracts(uniqueItems(value))}
            inputValue={contractInput}
            onInputChange={(_, value) => setContractInput(value)}
            renderInput={(params) => (
              <TextField {...params} label="Contract types" helperText="Pick one or type your own and press Enter" />
            )}
          />

          <TextField
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Kraków, Poland"
            slotProps={{ htmlInput: { maxLength: 200 } }}
          />

          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={saving} color="inherit">
          Cancel
        </Button>
        <Button type="submit" variant="contained" loading={saving}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  )
}
