// React Imports
import { useState } from "react"
import { useNavigate } from "react-router"

// Another Imports
import type ICredentials from "../../interfaces/credentials.interface"
import { checkCredentials } from "./Auth/postCredentials"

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
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isFormValid = username.trim().length > 0 && password.trim().length > 0

  const checkLogin = async() => {

    setIsLoading(true)

    const credentials: ICredentials = {
      username: username,
      password: password
    }

    const response = await checkCredentials(credentials);

    if(response.status === 400) {
      setError("Credenciales incorrectas, intenta de nuevo.")
      setIsLoading(false)
      return;
    }

    localStorage.setItem("accessToken", response.accessToken)
    setIsLoading(false)
    navigate("/posts")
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
                mask={showPassword} 
                onMaskChange={(e: InputPasswordMaskChangeEvent) => setShowPassword(e.value)} 
                onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.currentTarget.value)} 
              />
              <Label htmlFor="password">Contraseña</Label>
            </FloatLabel>
              <IconField.Inset>{showPassword ? <Eye onClick={() => setShowPassword(false)} /> : <EyeSlash onClick={() => setShowPassword(true)} />}</IconField.Inset>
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
