import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from './routes.js'

// Created once, outside the component, so it survives re-renders.
const router = createBrowserRouter(routes)

function App() {
  return <RouterProvider router={router} />
}

export default App
