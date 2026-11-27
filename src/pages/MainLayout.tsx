import { Outlet } from "react-router"
import MainMenu from "./Menu"

export const Layout = () => {
  return (
    <div>
      <MainMenu />
      <Outlet />
    </div>
  )
}
