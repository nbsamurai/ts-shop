import {
  BadgeValue,
  InventoryValue,
  ProductInsert,
  ProductSelect,
} from '@/db/schema'
import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/ui/field-error'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { createServerFn } from '@tanstack/react-start'

export const Route = createFileRoute('/products/create-product')({
  component: RouteComponent,
})

const productFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z
    .string()
    .refine((val) => !isNaN(Number(val)), 'Price must be a number'),
  badge: z.union([
    z.enum(['New', 'Featured', 'Sale', 'Limited']),
    z.undefined(),
  ]),
  image: z
    .url('Image must be a valid URL')
    .max(512, 'Image must be less than 512 characters'),
  inventory: z.enum(['in-stock', 'backorder', 'preorder']),
  rating: z.number().min(0, 'Rating is required'),
  reviews: z.number().min(0, 'Reviews is required'),
})

type CreateProductData = {
  name: string
  description: string
  price: string
  badge?: BadgeValue
  image: string
  inventory: InventoryValue
}

const createProductServerFn = createServerFn({ method: 'POST' })
  .inputValidator((data: CreateProductData) => data)
  .handler(async ({ data }): Promise<ProductSelect> => {
    const { createProduct } = await import('@/data/products')
    const productData: ProductInsert = {
      name: data.name,
      description: data.description,
      price: data.price,
      badge: data.badge ?? null,
      image: data.image,
      inventory: data.inventory,
    }
    return createProduct(productData)
  })

function RouteComponent() {
  const navigate = useNavigate()
  const router = useRouter()
  const form = useForm({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      badge: undefined,
      image: '',
      inventory: 'in-stock' as InventoryValue,
      rating: 0,
      reviews: 0,
    },

    validators: {
      onChange: ({ value }) => {
        const result = productFormSchema.safeParse(value)
        if (!result.success) {
          return result.error.issues.map((issue) => issue.message).join(', ')
        }
        return undefined
      },
    },
    onSubmit: async ({ value }) => {
      try {
        await createProductServerFn({
          data: {
            name: value.name,
            description: value.description,
            price: value.price,
            badge: value.badge ?? undefined,
            image: value.image,
            inventory: value.inventory,
          },
        })

        await router.invalidate({ sync: true })
        navigate({ to: '/products' })
      } catch (error) {
        console.error('Error creating product:', error)
      }
    },
  })
  return (
    <div className="mx-auto max-w-7xl py-8 px-4">
      <div className="space-y-6">
        <Card>
          <CardHeader className="gap-2">
            <CardTitle className="text-lg">Create Product</CardTitle>
            <CardDescription className="line-clamp-2">
              Fill in the details to create a new product to the catalog
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardContent>
            <form
              className="space-y-6"
              onSubmit={(e) => {
                e.preventDefault()
                e.stopPropagation()
                form.handleSubmit()
              }}
            >
              <form.Field name="name">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Name</Label>
                    <Input
                      id={field.name}
                      type="text"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Enter product name"
                      aria-invalid={!field.state.meta.isValid}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </div>
                )}
              </form.Field>
              <form.Field name="description">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Description</Label>
                    <Textarea
                      id={field.name}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Enter product description"
                      aria-invalid={!field.state.meta.isValid}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </div>
                )}
              </form.Field>
              <form.Field name="price">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Price</Label>
                    <Input
                      id={field.name}
                      type="number"
                      step="0.01"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="0.00"
                      aria-invalid={!field.state.meta.isValid}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </div>
                )}
              </form.Field>

              <form.Field name="image">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Image</Label>
                    <Input
                      id={field.name}
                      type="url"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      aria-invalid={!field.state.meta.isValid}
                    />
                    <FieldError errors={field.state.meta.errors} />
                  </div>
                )}
              </form.Field>

              <form.Field name="badge">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Badge (optional)</Label>
                    <Select
                      value={field.state.value ?? ''}
                      onValueChange={(value) =>
                        field.handleChange(
                          value === '' ? undefined : (value as BadgeValue),
                        )
                      }
                    >
                      <SelectTrigger id={field.name} className={'w-full'}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        <SelectItem value="New">New</SelectItem>
                        <SelectItem value="Sale">Sale</SelectItem>
                        <SelectItem value="Featured">Featured</SelectItem>
                        <SelectItem value="Limited">Limited</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </div>
                )}
              </form.Field>

              <form.Field name="inventory">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Inventory Status</Label>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(value as InventoryValue)
                      }
                    >
                      <SelectTrigger id={field.name} className={'w-full'}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="in-stock">In Stock</SelectItem>
                        <SelectItem value="backorder">Backorder</SelectItem>
                        <SelectItem value="preorder">Preorder</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </div>
                )}
              </form.Field>

              <form.Subscribe
                selector={(state) => [state.isSubmitting, state.canSubmit]}
              >
                {([isSubmitting, canSubmit]) => (
                  <div className="flex gap-4">
                    <Button type="submit" disabled={!canSubmit || isSubmitting}>
                      {isSubmitting ? 'Creating...' : 'Create Product'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSubmitting}
                      onClick={() =>
                        navigate({
                          to: '/products',
                        })
                      }
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </form.Subscribe>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
