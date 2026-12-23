import { useMemo } from "react"
import { AuthContext } from "./auth-context"
import type { ReactNode } from "react"
import type { User } from "./auth-context"

export function AuthProvider({
  children,
  initialUser,
  initialIsAuthenticated,
}: {
  children: ReactNode
  initialUser: User | null
  initialIsAuthenticated: boolean
}) {
  const value = useMemo(
    () => ({
      isAuthenticated: initialIsAuthenticated,
      user: initialUser,
      isLoading: false,
    }),
    [initialUser, initialIsAuthenticated]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
