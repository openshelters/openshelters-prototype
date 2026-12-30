import { useState, type ReactNode } from 'react'
import { loadRole, RoleContext, saveRole, type Role } from '@/shell/role'

/** The role that the user chose in the demo panel. It is saved on the device. */
export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState(loadRole)

  const changeRole = (next: Role) => {
    setRole(next)
    saveRole(next)
  }

  return (
    <RoleContext value={{ role, setRole: changeRole }}>{children}</RoleContext>
  )
}
