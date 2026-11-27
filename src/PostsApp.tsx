import { RouterProvider } from "react-router"
import { router } from "./router"

export const PostsApp = () => {
  return (
    <>
        <RouterProvider router={router} />
    </>
  )
}
