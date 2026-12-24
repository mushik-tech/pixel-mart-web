"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowLeft, Loader2, RefreshCw } from "lucide-react"

import { ProductForm } from "@/components/dashboard/add-product-form"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import type { Product, ProductResponse } from "@/types/products"

export function EditProductForm({ productId }: { productId: string }) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadProduct = useCallback(async () => {
    setLoading(true)
    setError(null)
    setProduct(null)

    try {
      const response = await apiFetch<{
        success: true
        data: ProductResponse
      }>(`/api/products/mine/${productId}`)
      setProduct(response.data.product)
    } catch (loadError) {
      setError(
        loadError instanceof Error && loadError.message
          ? loadError.message
          : "Unable to load this product. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }, [productId])

  useEffect(() => {
    // Fetching the seller's product is the external synchronization for this page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProduct()
  }, [loadProduct])

  if (loading) {
    return (
      <section
        aria-label="Loading product"
        className="grid min-h-72 place-items-center rounded-2xl border border-border/80 bg-card p-8 text-sm text-muted-foreground"
      >
        <div className="flex items-center gap-2">
          <Loader2
            className="size-5 animate-spin text-violet"
            aria-hidden="true"
          />
          Loading product details...
        </div>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section
        aria-labelledby="edit-product-error-title"
        className="mx-auto max-w-xl rounded-2xl border border-border/80 bg-card p-6 sm:p-8"
      >
        <div className="flex gap-3">
          <AlertTriangle
            className="mt-0.5 size-5 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
              Seller dashboard
            </p>
            <h1
              id="edit-product-error-title"
              className="mt-2 font-display text-2xl font-semibold text-foreground"
            >
              Unable to load product
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {error ?? "Product not found."}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="button" onClick={() => void loadProduct()}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
          <Link
            href="/dashboard/seller/products"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <ArrowLeft aria-hidden="true" />
            Back to My Products
          </Link>
        </div>
      </section>
    )
  }

  if (product.status === "suspended" || product.status === "removed") {
    return (
      <section
        aria-labelledby="edit-product-locked-title"
        className="mx-auto max-w-xl rounded-2xl border border-border/80 bg-card p-6 sm:p-8"
      >
        <div className="flex gap-3">
          <AlertTriangle
            className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
              Seller dashboard
            </p>
            <h1
              id="edit-product-locked-title"
              className="mt-2 font-display text-2xl font-semibold text-foreground"
            >
              Product unavailable for editing
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {product.name} is currently {product.status} and can only be
              reactivated by an Admin after review.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/seller/products"
          className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
        >
          <ArrowLeft aria-hidden="true" />
          Back to My Products
        </Link>
      </section>
    )
  }

  return <ProductForm product={product} />
}
