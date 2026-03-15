import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function PrivateRoute({ children, roles }) {
  const { user, rol, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50">
      <div className="text-amber-700 text-lg">Cargando...</div>
    </div>
  )
  if (!user) return <Navigate to="/login" />
  if (roles && !roles.includes(rol)) return <Navigate to="/dashboard" />
  return children
}