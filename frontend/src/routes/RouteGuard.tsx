import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import type { Role } from '@/types'

const RANK: Record<Role, number> = { member: 1, mentor: 2, operator: 3, admin: 4 }

interface Props {
  requiredRole: Role
  children: React.ReactNode
}

export default function RouteGuard({ requiredRole, children }: Props) {
  const { token, user } = useAuthStore()
  const location = useLocation()

  if (!token || !user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  if (RANK[user.role] < RANK[requiredRole]) {
    return <Navigate to="/403" replace />
  }
  return <>{children}</>
}
