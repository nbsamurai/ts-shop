import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ShoppingBasket02Icon } from '@hugeicons/core-free-icons'
import { createServerFn } from '@tanstack/react-start'
import { useQuery } from '@tanstack/react-query'

const getCartItemsCount = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { getCartItemsCount } = await import('@/data/cart.server')
    const data = await getCartItemsCount()
    return data
  },
)

export default function Header() {
  const { data: cartItemsData } = useQuery({
    queryKey: ['cart-items-data'],
    queryFn: getCartItemsCount,
  })
  return (
    <header
      className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur 
      dark:border-slate-800 dark:bg-slate-900/80 dark:backdrop-blur-sm"
    >
      <div className=" mx-auto max-w-6xl px-4 py-3 items-center justify-between flex">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-800">
              <HugeiconsIcon icon={ShoppingBasket02Icon} size={20} />
            </div>

            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                TS Shop
              </span>
            </div>
          </Link>
          <nav className="hidden items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300 sm:flex">
            <Link
              to="/"
              className="rounded-lg px-3 py-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Home
            </Link>
            <Link
              to="/products"
              className="rounded-lg px-3 py-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Products
            </Link>
            <Link
              to="/products/create-product"
              className="rounded-lg px-3 py-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Create Product
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span>Cart</span>
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
              {cartItemsData?.count ?? 0}
            </span>
            <span className="hidden sm:inline text-[11px] font-medium text-slate-500">
              ${cartItemsData?.total ?? '$0'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
