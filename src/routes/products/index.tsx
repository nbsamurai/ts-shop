import ProductCard from '@/components/ProductCard'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { createMiddleware, createServerFn } from '@tanstack/react-start'

const fetchProducts = createServerFn({ method: 'GET' }).handler(async () => {
  const { getAllProducts } = await import('@/data/products')
  const data = await getAllProducts()
  return data
})

const loggerMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    console.log(
      'Logger middleware',
      request.url,
      'from',
      request.headers.get('origin'),
    )
    return next()
  },
)

export const Route = createFileRoute('/products/')({
  component: RouteComponent,
  loader: async () => {
    return fetchProducts()
  },
  server: {
    middleware: [loggerMiddleware],
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json()
        return Response.json({
          message: 'Hello, world! from POST request',
          body,
        })
      },
    },
  },
})

function RouteComponent() {
  const products = Route.useLoaderData()

  const { data } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(),
    initialData: products,
  })

  console.log(data)

  return (
    <div className="space-y-6">
      <section className="space-y-4 max-w-6xl mx-auto">
        <Card className="p-6 shadow-md bg-white/80">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardHeader className="px-0">
                <p className="uppercase text-sm tracking-wide text-slate-500">
                  TS Shop Catalog
                </p>
                <CardTitle className="text-2xl font-semibold">
                  Browse our catalog of products
                </CardTitle>
              </CardHeader>
              <CardDescription className="text-slate-600 text-sm">
                Explore our collection of products. Browse our catalog of
                products and find the perfect product for you.
              </CardDescription>
            </div>
          </div>
        </Card>
      </section>
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.map((product, index) => (
            <ProductCard key={`product-${index}`} product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
