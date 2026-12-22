import { Box, CircularProgress } from '@mui/material'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router'
import { useAuth } from './auth/AuthProvider'
import AppLayout from './components/AppLayout'
import LoginPage from './pages/LoginPage'
import JobAdsPage from './pages/JobAdsPage'
import AddAdPage from './pages/AddAdPage'
import AdDetailPage from './pages/AdDetailPage'

/** Where a signed-out user wanted to go, so we can send them there after login. */
interface FromState {
  from?: string
}

/** Signed-in pages only. A signed-out user goes to /login. */
function RequireAuth() {
  const { session } = useAuth()
  const location = useLocation()
  if (!session) {
    const state: FromState = { from: location.pathname }
    return <Navigate to="/login" replace state={state} />
  }
  return <Outlet />
}

/** The login page only for signed-out users. After login, go back to the page they wanted. */
function GuestOnly() {
  const { session } = useAuth()
  const location = useLocation()
  if (session) {
    const from = (location.state as FromState | null)?.from ?? '/ads'
    return <Navigate to={from} replace />
  }
  return <Outlet />
}

/**
 * "/" sends the user on. Keep the query and hash: after a failed Google login,
 * Supabase returns here with an OAuth error in them (LoginPage reads it).
 *
 * Read window.location, not useLocation(): the router keeps the URL from when it started,
 * but supabase-js has since removed the one-time `?code=` / `#access_token=` with
 * history.replaceState. Copying the old URL would bring the used code back.
 */
function RootRedirect() {
  const { session } = useAuth()
  const { search, hash } = window.location
  return <Navigate to={{ pathname: session ? '/ads' : '/login', search, hash }} replace />
}

export default function App() {
  const { loading } = useAuth()

  // Wait for Supabase to read the session (also from the URL after Google login) before routing.
  if (loading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="/ads" element={<JobAdsPage />} />
          <Route path="/ads/new" element={<AddAdPage />} />
          <Route path="/ads/:id" element={<AdDetailPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
