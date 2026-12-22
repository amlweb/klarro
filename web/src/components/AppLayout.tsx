import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlined'
import { Link as RouterLink, Outlet } from 'react-router'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'

/** The frame for every signed-in page: top bar + page content. */
export default function AppLayout() {
  const { session } = useAuth()

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Box
            component={RouterLink}
            to="/ads"
            sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, color: 'inherit', textDecoration: 'none' }}
          >
            <WorkOutlinedIcon sx={{ mr: 1 }} />
            <Typography variant="h6" component="span">
              Klarro
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
            {session?.user.email}
          </Typography>
          <Button color="inherit" onClick={() => supabase.auth.signOut()}>
            Sign out
          </Button>
        </Toolbar>
      </AppBar>

      <Container component="main" sx={{ py: 4 }}>
        <Outlet />
      </Container>
    </>
  )
}
