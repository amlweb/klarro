import { AppBar, Avatar, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import { Link as RouterLink, Outlet } from 'react-router'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import Logo from './Logo'

/** The frame for every signed-in page: top bar + page content. */
export default function AppLayout() {
  const { session } = useAuth()
  const email = session?.user.email ?? ''

  return (
    <>
      <AppBar position="sticky">
        <Container maxWidth="md" disableGutters>
          <Toolbar sx={{ gap: 2 }}>
            <Box
              component={RouterLink}
              to="/ads"
              aria-label="Klarro, go to my job applications"
              sx={{ flexGrow: 1, color: 'inherit', textDecoration: 'none' }}
            >
              <Logo />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ width: 28, height: 28, fontSize: 14, bgcolor: 'primary.light', color: 'primary.dark' }}>
                {email.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="body2" color="text.secondary">
                {email}
              </Typography>
            </Box>
            <Button color="inherit" onClick={() => supabase.auth.signOut()}>
              Sign out
            </Button>
          </Toolbar>
        </Container>
      </AppBar>

      <Container component="main" maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
        <Outlet />
      </Container>
    </>
  )
}
