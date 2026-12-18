import { createTheme } from '@mui/material'

// One place for colours and shapes. Change these instead of styling components one by one.
export const theme = createTheme({
  // Light only. With `dark: true` MUI follows the OS setting and can show a dark page.
  palette: {
    mode: 'light',
    primary: { main: '#3f51b5' },
    background: { default: '#ffffff', paper: '#ffffff' },
  },
  shape: { borderRadius: 10 },
})
