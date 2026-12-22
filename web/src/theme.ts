import { createTheme } from '@mui/material'
import '@fontsource-variable/inter'

const border = '#E5E7EB'

// One place for colours, type and shapes. Change these instead of styling components one by one.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4F46E5', light: '#EEF2FF', dark: '#4338CA', contrastText: '#ffffff' },
    secondary: { main: '#0EA5E9' },
    success: { main: '#16A34A' },
    error: { main: '#DC2626' },
    text: { primary: '#111827', secondary: '#4B5563' },
    divider: border,
    background: { default: '#ffffff', paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter Variable", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.35 },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 10, paddingInline: 16 } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: { root: { backgroundColor: '#ffffff', borderBottom: `1px solid ${border}` } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderColor: border } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500, borderRadius: 8 } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 10 } },
    },
  },
})
