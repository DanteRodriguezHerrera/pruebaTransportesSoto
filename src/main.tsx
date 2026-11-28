import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import { store } from './app/store'

import Aura from '@primeuix/themes/aura';
import { PrimeReactProvider } from '@primereact/core';

import { PostsApp } from "./PostsApp"

import "./index.css"
import "./App.css"

const primereact = {
    theme: {
        preset: Aura,
        options: {
          darkModeSelector: 'none',
        }
    },
    license: "eyJpZCI6IjUwNjQ2YmZhLTE5YWUtNDM4NC05YWM0LTUwOTMwZGZhNGM5YyIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTU3NTI4MDAsImV4cCI6MTgyNzI4ODgwMH0.FzVbHigCfI7Xx1qn7-puiSkLvw_8F07iudwBmdOSjdXx_cqBwgSwz5AhoTFKumrFsnLVJozboqwi1HjRIFoMBA"
};

const container = document.getElementById("root")

if (container) {
  const root = createRoot(container)

  root.render(
    <StrictMode>
      <Provider store={store}>
        <PrimeReactProvider preflight={false} {...primereact}>
          <PostsApp />
        </PrimeReactProvider>
      </Provider>
    </StrictMode>,
  )
} else {
  throw new Error(
    "Root element with ID 'root' was not found in the document. Ensure there is a corresponding HTML element with the ID 'root' in your HTML file.",
  )
}
