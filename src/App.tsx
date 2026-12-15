import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import Home from '@/pages/Home'
import Auth from '@/pages/Auth'
import Listings from '@/pages/Listings'
import PropertyDetail from '@/pages/PropertyDetail'
import Dashboard from '@/pages/Dashboard'
import Report from '@/pages/Report'

function AgentRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, initialized } = useAuthStore()
  if (!initialized) return null
  if (!user || profile?.role !== 'agent') return <Navigate to="/auth" replace />
  return <>{children}</>
}

// index.html carries a static landing page above the React root. It belongs to "/"
// only: on every other route it is hidden (see the .app-route rule in index.html),
// otherwise a listing renders underneath a full landing page and its footer.
function LandingVisibility() {
  const { pathname } = useLocation()
  useEffect(() => {
    const root = document.documentElement
    const hide = pathname !== '/'
    if (root.classList.contains('app-route') !== hide) {
      root.classList.toggle('app-route', hide)
      window.scrollTo(0, 0)
    }
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <LandingVisibility />
      <Routes>
        <Route path="/"             element={<Home />} />
        <Route path="/auth"         element={<Auth />} />
        <Route path="/listings"     element={<Listings />} />
        <Route path="/listings/:id" element={<PropertyDetail />} />
        <Route path="/dashboard"    element={<AgentRoute><Dashboard /></AgentRoute>} />
        <Route path="/report/:id"   element={<AgentRoute><Report /></AgentRoute>} />
        <Route path="*"             element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
