import { Accordion, AccordionDetails, AccordionSummary, Box, Chip, Stack, Typography } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import type { JobAd } from '../../lib/types'

/** A titled block of text written by Claude from the ad, or a short note when there is none. */
function TextSection({ title, text }: { title: string; text: string | null }) {
  return (
    <Box component="section">
      <Typography variant="subtitle1" component="h2" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {text ? (
        <Typography sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word', lineHeight: 1.65 }}>{text}</Typography>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Not described in the ad.
        </Typography>
      )}
    </Box>
  )
}

/** A titled list of chips, or a short note when the list is empty. */
function ChipSection({ title, items, tinted = false }: { title: string; items: string[]; tinted?: boolean }) {
  return (
    <Box component="section">
      <Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      {items.length > 0 ? (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {items.map((item) => (
            <Chip
              key={item}
              label={item}
              variant={tinted ? 'filled' : 'outlined'}
              sx={tinted ? { bgcolor: 'primary.light', color: 'primary.dark' } : undefined}
            />
          ))}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Not mentioned in the ad.
        </Typography>
      )}
    </Box>
  )
}

/** The main column of the detail view: descriptions, skills, benefits and the original text. */
export default function AdSections({ ad }: { ad: JobAd }) {
  return (
    <Stack spacing={4}>
      <TextSection title="About the role" text={ad.job_description} />
      <TextSection title="About the company" text={ad.company_description} />
      <ChipSection title="Required skills" items={ad.tech_requirements} tinted />
      <ChipSection title="Nice to have" items={ad.nice_to_have} />
      <ChipSection title="Benefits" items={ad.benefits} />

      {ad.raw_text && (
        <Accordion variant="outlined" disableGutters sx={{ borderRadius: 3, '&::before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="subtitle1" component="h2">
              Original ad text
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 480, overflowY: 'auto' }}
            >
              {ad.raw_text}
            </Typography>
          </AccordionDetails>
        </Accordion>
      )}
    </Stack>
  )
}
