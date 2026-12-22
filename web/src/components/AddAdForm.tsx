import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Alert, Box, Button, Card, CardContent, Divider, Stack, TextField, Typography } from '@mui/material'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import { ApiError, extractAd, type ExtractInput } from '../lib/api'
import type { JobAd } from '../lib/types'

// The same limits as the server (server/src/extract/schema.ts).
const MIN_TEXT = 50
const MAX_TEXT = 50_000

function isHttpUrl(value: string): boolean {
  if (!URL.canParse(value)) return false
  const { protocol } = new URL(value)
  return protocol === 'http:' || protocol === 'https:'
}

interface Props {
  /** Called with the saved ad after a successful extraction. Errors are shown in the form. */
  onAdded: (ad: JobAd) => void
}

/** One form with both options: a link to the ad, or the pasted ad text. */
export default function AddAdForm({ onAdded }: Props) {
  const [url, setUrl] = useState('')
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Lets us cancel the request when the user leaves the page, so a late answer
  // does not navigate away from whatever they are doing now.
  const requestRef = useRef<AbortController | null>(null)

  useEffect(() => () => requestRef.current?.abort(), [])

  const urlValue = url.trim()
  const textValue = text.trim()

  const urlError = urlValue !== '' && !isHttpUrl(urlValue)
  const textTooShort = textValue !== '' && textValue.length < MIN_TEXT
  const textTooLong = textValue.length > MAX_TEXT
  const bothFilled = urlValue !== '' && textValue !== ''
  const canSubmit =
    (urlValue !== '' || textValue !== '') && !bothFilled && !urlError && !textTooShort && !textTooLong

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit || loading) return

    const input: ExtractInput = urlValue ? { url: urlValue } : { text: textValue }
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError(null)
    try {
      const ad = await extractAd(input, controller.signal)
      if (controller.signal.aborted) return
      onAdded(ad)
    } catch (err) {
      // The user left the page: do nothing. (The server may still finish and save the ad.)
      if (controller.signal.aborted) return
      // The server also saves a "failed" row, so the ad shows up in the list with that status.
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Box component="form" noValidate onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Link to the ad"
              type="url"
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              error={urlError}
              helperText={urlError ? 'Enter a full link that starts with http:// or https://' : ' '}
              fullWidth
            />

            <Divider>
              <Typography variant="body2" color="text.secondary">
                or
              </Typography>
            </Divider>

            <TextField
              label="Ad text"
              placeholder="Paste the whole job ad here"
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={loading}
              error={textTooShort || textTooLong}
              helperText={
                textTooShort
                  ? `The text is too short (at least ${MIN_TEXT} characters).`
                  : `${textValue.length.toLocaleString()} / ${MAX_TEXT.toLocaleString()} characters`
              }
              multiline
              minRows={5}
              maxRows={15}
              fullWidth
            />

            {bothFilled && (
              <Alert severity="warning">Use either the link or the text, not both. Clear one of the fields.</Alert>
            )}

            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Button
                type="submit"
                variant="contained"
                startIcon={<AutoAwesomeOutlinedIcon />}
                loading={loading}
                loadingPosition="start"
                disabled={!canSubmit}
              >
                Extract details
              </Button>
              <Typography variant="body2" color="text.secondary" role="status">
                {loading ? 'Reading the ad… This can take up to a minute.' : ''}
              </Typography>
            </Stack>

            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </Box>
      </CardContent>
    </Card>
  )
}
