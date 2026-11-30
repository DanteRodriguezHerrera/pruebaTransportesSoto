## What's inside

- `src/app/store.ts` - the Redux store, set up with `combineSlices` and `configureStore`, plus a `makeStore` factory and the `RootState` / `AppDispatch` types
- `src/app/hooks.ts` - pre-typed `useAppSelector` and `useAppDispatch`
- `src/features/counter` - a `createSlice` example with a thunk, plus tests
- `src/features/quotes` - an RTK Query API slice fetching from a public API
- `src/utils/test-utils.tsx` - a `renderWithProviders` helper for testing components that use the store

Linting and formatting use [oxlint](https://oxc.rs/docs/guide/usage/linter) and [oxfmt](https://oxc.rs/docs/guide/usage/formatter).

## Scripts

- `dev` / `start` - start the dev server
- `build` - build for production
- `preview` - preview the production build locally
- `test` - run the tests once
- `lint` / `lint:fix` - lint with oxlint
- `format` / `format:check` - format with oxfmt
- `type-check` - run the TypeScript compiler without emitting

## Run the app
1. `node version` - nvm install 24.15.0
2. `change version` - nvm use 24.15.0
3. `node_modules` - npm install
4. `run in local machine` - npm run start
5. `browser` - http://localhost:5173

## Libraries
- `Prime Icons` - UI Icons
- `Prime react` - UI Components
- `Prime uix` - Theme
- `Redux Toolkit` - Store, Slices, Reducers
- `Axios` - HTTP requests, interceptor
- `React Router` - Handle Routing
- `Tailwind CSS` - Easy components styling
- `React-Form-Hook` - Handle Forms and validations