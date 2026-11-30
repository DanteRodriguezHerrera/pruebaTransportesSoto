// React Imports
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"

// Redux Imports
import { useAppDispatch, useAppSelector } from "../../app/hooks"
import { loginAction, logout, refreshTokenAction } from "./AuthReducer/authSlice"

// Another Imports
import type ICredentials from "../../interfaces/credentials.interface"

// PrimeReact imports
import { Eye, EyeSlash } from "@primeicons/react"
import { Button } from "@primereact/ui/button"
import { FloatLabel } from "@primereact/ui/floatlabel"
import { InputText } from "@primereact/ui/inputtext"
import { InputPassword, type InputPasswordMaskChangeEvent } from '@primereact/ui/inputpassword';
import { IconField } from '@primereact/ui/iconfield';
import { Fluid } from '@primereact/ui/fluid';
import { Label } from '@primereact/ui/label';

import "./Login.css"

export const Login = () => {
  const navigate = useNavigate()

  const dispatch = useAppDispatch()
  const { isLoading, error } = useAppSelector(state => state.auth)

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const sessionChecked = useRef(false)

  // Si ya hay una sesión guardada, se refresca el access token y se
  // restaura la navegación directamente a /posts.
  useEffect(() => {
    if (sessionChecked.current) return
    sessionChecked.current = true

    const restoreSession = async () => {
      const accessToken = localStorage.getItem("accessToken")
      const refreshToken = localStorage.getItem("refreshToken")

      if (!accessToken || !refreshToken) return

      const result = await dispatch(refreshTokenAction(refreshToken)).unwrap()

      if (typeof result !== "string") {
        navigate("/posts")
        return
      }

      dispatch(logout())
    }

    restoreSession()
  }, [dispatch, navigate])

  const isFormValid = username.trim().length > 0 && password.trim().length > 0

  const checkLogin = async() => {

    const credentials: ICredentials = {
      username: username,
      password: password
    }

    try {
      const result = await dispatch(loginAction(credentials)).unwrap()

      if (typeof result !== "string") {
        navigate("/posts")
      }
    } catch {
      // El error ya se guarda en el estado de auth y se muestra en el formulario.
    }

  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <header className="login-card-header">
          <h1 id="login-title" className="login-card-title">
            Iniciar sesión
          </h1>
          <p className="login-card-subtitle">
            Ingresa tus credenciales para continuar
          </p>
        </header>

        <Fluid>
          <FloatLabel>
              <InputText value={username} onInput={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.currentTarget.value)} id="username" />
              <Label htmlFor="username">Username</Label>
          </FloatLabel>
        </Fluid>

        <Fluid>
          <IconField.Root>
            <FloatLabel>
              <InputPassword 
                mask={!showPassword} 
                onMaskChange={(e: InputPasswordMaskChangeEvent) => setShowPassword(e.value)} 
                onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.currentTarget.value)} 
              />
              <Label htmlFor="password">Contraseña</Label>
            </FloatLabel>
              <IconField.Inset>{!showPassword ? <Eye onClick={() => setShowPassword(true)} /> : <EyeSlash onClick={() => setShowPassword(false)} />}</IconField.Inset>
          </IconField.Root>
        </Fluid>

        {error && (
          <p className="incorrect-credentials" role="alert">
            {error}
          </p>
        )}

        <Button
          fluid 
          disabled={!isFormValid || isLoading}
          onClick={checkLogin}
        >
          {isLoading ? "Iniciando sesión..." : "Iniciar sesión"}
        </Button>
      </section>
    </main>
  )
}

export default Login
