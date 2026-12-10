import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Spinner = () => <div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" /></div>

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Spinner />
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />
}

// UI convenience only. Real protection is Row Level Security in supabase/schema.sql.
export function RequireAdmin({ children }) {
  const { user, profile, isAdmin, loading } = useAuth()
  if (loading || (user && !profile)) return <Spinner />
  return user && isAdmin ? children : <Navigate to="/admin/login" replace />
}
