import { Navigate } from 'react-router'
import { useRole } from '@/shell/role'
import { getStartPath } from '@/shell/sections'

/** The address "/" opens the start page of the role. */
export function StartPage() {
  const { role } = useRole()
  return <Navigate to={getStartPath(role)} replace />
}
