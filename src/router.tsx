import { createRouter, Link } from '@tanstack/react-router'

// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { QueryClient } from '@tanstack/react-query'

// Create a new router instance
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {
      queryClient: new QueryClient(),
    },

    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultPreload: 'intent',
    defaultNotFoundComponent: () => {
      return (
        <div className="flex items-center justify-center h-screen">
          <h1 className="text-2xl font-bold">Page Not Found</h1>

          <Link to="/" className="text-sm text-blue-500">
            Go back to the home page
          </Link>
        </div>
      )
    },
  })

  return router
}
