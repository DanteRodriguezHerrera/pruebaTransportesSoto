import { createBrowserRouter } from "react-router";
import { lazy } from "react";
import { Layout } from "./pages/MainLayout";

const Login = lazy(() => import('./pages/Login/Login'));
const PostsView = lazy(() => import('./pages/Posts/PostsView/PostsView'));
const PostForm = lazy(() => import('./pages/Posts/PostForm/PostForm'));

export const router = createBrowserRouter([
    {
        path: '/',
        element: <Login />
    },
    {
        path: 'posts',
        element: <Layout />,
        children: [
            {
                index: true,
                element: <PostsView />
            },
            {
                path: 'new-post',
                element: <PostForm />
            }
        ]
    },
])