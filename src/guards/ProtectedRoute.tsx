import type { ReactNode } from "react"
import { Navigate } from "react-router"

type ProtectedRouteProps = {
  children: ReactNode
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const token = localStorage.getItem("accessToken")

  if (!token) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
