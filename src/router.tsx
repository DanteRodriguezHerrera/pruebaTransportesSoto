import { createBrowserRouter } from "react-router";
import { lazy } from "react";
import { ProtectedRoute } from "./guards/ProtectedRoute";
import { Layout } from "./pages/MainLayout";

const Login = lazy(() => import('./pages/Login/Login'));
const PostsView = lazy(() => import('./pages/Posts/PostsView/PostsView'));

export const router = createBrowserRouter([
    {
        path: '/',
        element: <Login />
    },
    {
        path: 'posts',
        element: (
            <ProtectedRoute>
                <Layout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <PostsView />
            }
        ]
    },
])