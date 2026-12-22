import { useState } from 'react'
import { Button, Divider, IconButton, Snackbar, Stack, Tooltip } from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import type { JobAd } from '../../lib/types'
import { formatSalary } from '../../lib/salary'
import { workModeStyle } from '../../lib/workMode'
import { isHttpUrl } from '../../lib/url'
import { Fact, SideCard } from './SideCard'
import EditOfferDialog from './EditOfferDialog'
import ReanalyzeAdButton from './ReanalyzeAdButton'
import DeleteAdButton from './DeleteAdButton'

interface Props {
  ad: JobAd
  /**
   * True while a status change saves. Editing and Analyse again wait for it:
   * two answers could otherwise arrive in the wrong order.
   */
  busy: boolean
  /** Called with the updated ad after Edit offer or Analyse again. */
  onChange: (ad: JobAd) => void
  /** Called after the ad is deleted. */
  onDeleted: () => void
}

/** "Offer" card: salary, work mode, contract and location, with Edit, the source link, Analyse again and Delete. */
export default function OfferCard({ ad, busy, onChange, onDeleted }: Props) {
  const [editing, setEditing] = useState(false)
  const [reanalyzed, setReanalyzed] = useState(false)

  return (
    <SideCard
      title="Offer"
      action={
        <Tooltip title="Edit offer">
          {/* The span keeps the tooltip working while the button is disabled. */}
          <span>
            <IconButton
              onClick={() => setEditing(true)}
              disabled={busy}
              aria-label="Edit offer: salary, work mode, contract and location"
              sx={{ mr: -1 }}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      }
    >
      <Stack component="dl" spacing={2} sx={{ m: 0 }}>
        <Fact label="Salary">{formatSalary(ad)}</Fact>
        <Fact label="Work mode">{ad.work_mode ? workModeStyle[ad.work_mode].label : null}</Fact>
        <Fact label="Contract">{ad.contract_types.length ? ad.contract_types.join(', ') : null}</Fact>
        <Fact label="Location">{ad.location}</Fact>
      </Stack>

      <Divider sx={{ my: 2.5 }} />
      <Stack spacing={1}>
        {/* Check the scheme: a row could hold e.g. a javascript: link, which must never go into href. */}
        {ad.source_url && isHttpUrl(ad.source_url) && (
          <Button
            href={ad.source_url}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            fullWidth
            endIcon={<OpenInNewIcon />}
          >
            Open original ad
          </Button>
        )}
        {/* Needs the saved text or the link; an ad always has one of them. */}
        {(ad.raw_text || ad.source_url) && (
          <ReanalyzeAdButton
            ad={ad}
            disabled={busy}
            onDone={(updated) => {
              onChange(updated)
              setReanalyzed(true)
            }}
          />
        )}
      </Stack>
      <Divider sx={{ my: 2.5 }} />
      <DeleteAdButton ad={ad} onDeleted={onDeleted} />

      <Snackbar
        open={reanalyzed}
        autoHideDuration={6000}
        onClose={() => setReanalyzed(false)}
        message="Analysed again. The details are up to date."
      />
      {editing && (
        <EditOfferDialog
          ad={ad}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setEditing(false)
            onChange(updated)
          }}
        />
      )}
    </SideCard>
  )
}
