import { createContext, useContext } from 'react'

// The roles of milestone 1; the default is first.
export const roles = ['volunteer', 'staff'] as const
export type Role = (typeof roles)[number]

type RoleContextValue = {
  role: Role
  setRole: (role: Role) => void
}

export const RoleContext = createContext<RoleContextValue | null>(null)

export function useRole() {
  const value = useContext(RoleContext)
  if (!value) throw new Error('useRole needs <RoleProvider>')
  return value
}

const storageKey = 'role'

// The browser can block localStorage. Then the role is not saved, but the app
// works.
export function loadRole(): Role {
  try {
    const saved = localStorage.getItem(storageKey)
    return roles.find((role) => role === saved) ?? roles[0]
  } catch {
    return roles[0]
  }
}

export function saveRole(role: Role) {
  try {
    localStorage.setItem(storageKey, role)
  } catch {
    // Not saved, see above.
  }
}
