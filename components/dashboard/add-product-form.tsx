"use client"

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  Clock3,
  FileArchive,
  FileCheck2,
  ImageIcon,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  Tag,
  Trash2,
  Upload,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { env } from "@/config/env"
import { apiFetch } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import {
  PRODUCT_FILE_TYPE_OPTIONS,
  formatFileSize,
  formatPoishaForInput,
  getProductFileTypeForFilename,
  validateProductForm,
  validateProductUpdateForm,
  type ProductFormErrors,
  type ProductFormField,
  type ProductFormFiles,
  type ProductFormValues,
} from "@/lib/validations/product"
import type {
  CategoryListResponse,
  Product,
  ProductFileType,
  ProductResponse,
} from "@/types/products"

const initialValues: ProductFormValues = {
  name: "",
  categoryId: "",
  shortDescription: "",
  fullDescription: "",
  regularPrice: "",
  discountPrice: "",
  tags: "",
  fileType: "",
}

const initialFiles: ProductFormFiles = {
  thumbnail: null,
  previewImages: [],
  productFile: null,
}

const inputClassName =
  "h-11 rounded-xl border-input bg-background/70 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75"
const fileInputClassName =
  "h-auto min-h-11 cursor-pointer rounded-xl border-input bg-background/70 px-3 py-2 text-sm text-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:bg-secondary file:px-3 file:py-1.5 file:font-semibold file:text-foreground hover:file:bg-secondary/80 disabled:cursor-not-allowed"

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

function getProductImageUrl(url: string) {
  return url.startsWith("http") ? url : `${env.apiBaseUrl}${url}`
}

function getEditFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    categoryId: product.categoryId,
    shortDescription: product.shortDescription,
    fullDescription: product.fullDescription,
    regularPrice: formatPoishaForInput(product.regularPrice),
    discountPrice:
      product.discountPrice === null
        ? ""
        : formatPoishaForInput(product.discountPrice),
    tags: product.tags.join(", "),
    fileType: product.fileType,
  }
}

export function AddProductForm() {
  return <ProductForm />
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [categories, setCategories] = useState<
    { value: string; label: string; description: string | null }[]
  >([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [values, setValues] = useState<ProductFormValues>(() =>
    product ? getEditFormValues(product) : initialValues
  )
  const [files, setFiles] = useState<ProductFormFiles>(initialFiles)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true)
    setCategoriesError(null)

    try {
      const response = await apiFetch<{
        success: true
        data: CategoryListResponse
      }>("/api/categories")
      setCategories(
        response.data.categories.map((category) => ({
          value: category.id,
          label: category.name,
          description: category.description,
        }))
      )
    } catch (error) {
      setCategoriesError(
        getErrorMessage(error, "Unable to load categories. Please try again.")
      )
    } finally {
      setCategoriesLoading(false)
    }
  }, [])

  useEffect(() => {
    // Fetching the active category list is the external synchronization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories()
  }, [loadCategories])

  const selectedCategory = categories.find(
    (category) => category.value === values.categoryId
  )

  function clearError(field: ProductFormField) {
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function updateValue<K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    clearError(field)
  }

  function updateFile<K extends keyof ProductFormFiles>(
    field: K,
    value: ProductFormFiles[K]
  ) {
    setFiles((current) => ({ ...current, [field]: value }))
    clearError(field)
  }

  function handleProductFileChange(file: File | null) {
    updateFile("productFile", file)

    if (!file) return

    const detectedType = getProductFileTypeForFilename(file.name)
    if (detectedType) {
      setValues((current) => ({ ...current, fileType: detectedType }))
      clearError("fileType")
    }
  }

  function resetForm() {
    setValues(product ? getEditFormValues(product) : initialValues)
    setFiles(initialFiles)
    setErrors({})
    formRef.current?.reset()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const validationErrors = product
      ? validateProductUpdateForm(values, files, product)
      : validateProductForm(values, files)

    if (
      !categoriesLoading &&
      categories.length > 0 &&
      !categories.some((category) => category.value === values.categoryId)
    ) {
      validationErrors.categoryId = "Select an active category."
    }

    setErrors(validationErrors)

    const firstError = Object.values(validationErrors)[0]
    if (firstError) {
      toast.add({
        type: "error",
        title: "Please check your product details",
        description: firstError,
      })
      return
    }

    const { thumbnail, previewImages, productFile } = files
    const declaredFileSize = productFile?.size ?? product?.fileSizeBytes
    if (!values.fileType || !declaredFileSize) return

    const formData = new FormData()
    formData.append("name", values.name.trim())
    formData.append("categoryId", values.categoryId)
    formData.append("shortDescription", values.shortDescription.trim())
    formData.append("fullDescription", values.fullDescription.trim())
    formData.append("regularPrice", values.regularPrice.trim())
    formData.append("discountPrice", values.discountPrice.trim())
    formData.append("tags", values.tags)
    formData.append("fileType", values.fileType)
    formData.append("fileSize", String(declaredFileSize))
    if (thumbnail) {
      formData.append("thumbnail", thumbnail)
    }
    for (const previewImage of previewImages) {
      formData.append("previewImages", previewImage)
    }
    if (productFile) {
      formData.append("productFile", productFile)
    }

    setSubmitting(true)
    try {
      if (product) {
        const response = await apiFetch<{
          success: true
          data: ProductResponse
        }>(`/api/products/${product.id}`, {
          method: "PATCH",
          body: formData,
        })

        toast.add({
          type: "success",
          title: "Product updated for review",
          description: `${response.data.product.name} is now Pending Admin review.`,
        })
        router.push("/dashboard/seller/products")
        return
      }

      const response = await apiFetch<{
        success: true
        data: ProductResponse
      }>("/api/products", {
        method: "POST",
        body: formData,
      })

      toast.add({
        type: "success",
        title: "Product submitted for review",
        description: `${response.data.product.name} is now Pending Admin approval.`,
      })
      resetForm()
    } catch (error) {
      toast.add({
        type: "error",
        title: product
          ? "Unable to update product"
          : "Unable to submit product",
        description: getErrorMessage(error, "Please try again."),
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="add-product-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
            Seller dashboard
          </p>
          <h1
            id="add-product-title"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
          >
            {product ? "Update product" : "Add product"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {product
              ? "Update your listing details, images, or digital deliverable. Saving changes sends this product back to Pending for Admin review."
              : "Publish a new digital product to your storefront. Complete every required field and upload the files buyers will receive."}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
          <Clock3 className="size-4" aria-hidden="true" />
          {product
            ? product.status === "archived"
              ? "Relisting returns to Pending"
              : "Updates return to Pending"
            : "New products start Pending"}
        </span>
      </div>

      <div className="flex gap-3 rounded-2xl border border-violet/20 bg-violet/6 p-4 text-sm leading-6 text-muted-foreground">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0 text-violet"
          aria-hidden="true"
        />
        <p>
          {product
            ? "Saving changes returns this listing to Pending and hides it from public discovery and purchase until an Admin re-approves it. Any previous approved version remains stored for existing buyers."
            : "Your listing stays private and unavailable to buyers until an Admin approves it. Product files are stored privately and only the storage identifier is saved in the database."}
        </p>
      </div>

      <form
        ref={formRef}
        noValidate
        aria-label={product ? "Update product" : "Add product"}
        onSubmit={(event) => void handleSubmit(event)}
      >
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section
              aria-labelledby="product-details-title"
              className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6"
            >
              <div className="mb-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
                  Listing details
                </p>
                <h2
                  id="product-details-title"
                  className="mt-1 font-display text-xl font-semibold text-foreground"
                >
                  Product information
                </h2>
              </div>

              <FieldGroup className="gap-5">
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="product-name">
                    Product name <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <Input
                    id="product-name"
                    type="text"
                    placeholder="e.g. Minimal SaaS Dashboard UI Kit"
                    value={values.name}
                    onChange={(event) =>
                      updateValue("name", event.target.value)
                    }
                    aria-invalid={Boolean(errors.name)}
                    disabled={submitting}
                    className={inputClassName}
                  />
                  <FieldError
                    errors={[{ message: errors.name }]}
                    className="text-[0.8rem] leading-5"
                  />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.categoryId)}>
                    <FieldLabel htmlFor="product-category">
                      Category <span aria-hidden="true">*</span>
                    </FieldLabel>
                    <Select
                      items={categories}
                      value={values.categoryId || null}
                      onValueChange={(value) =>
                        updateValue(
                          "categoryId",
                          typeof value === "string" ? value : ""
                        )
                      }
                      disabled={
                        submitting ||
                        categoriesLoading ||
                        categories.length === 0
                      }
                    >
                      <SelectTrigger
                        id="product-category"
                        aria-invalid={Boolean(errors.categoryId)}
                      >
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem
                            key={category.value}
                            value={category.value}
                          >
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {categoriesLoading ? (
                      <FieldDescription className="flex items-center gap-2 text-xs leading-5">
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        Loading active categories...
                      </FieldDescription>
                    ) : categoriesError ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-destructive">
                        <span>{categoriesError}</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => void loadCategories()}
                        >
                          <RefreshCw aria-hidden="true" />
                          Retry
                        </Button>
                      </div>
                    ) : categories.length === 0 ? (
                      <FieldDescription className="text-xs leading-5">
                        No active categories are available right now.
                      </FieldDescription>
                    ) : !selectedCategory && product?.categoryName ? (
                      <FieldDescription className="text-xs leading-5 text-destructive">
                        {product.categoryName} is inactive. Select an active
                        category before saving.
                      </FieldDescription>
                    ) : selectedCategory?.description ? (
                      <FieldDescription className="text-xs leading-5">
                        {selectedCategory.description}
                      </FieldDescription>
                    ) : (
                      <FieldDescription className="text-xs leading-5">
                        Only active categories are shown.
                      </FieldDescription>
                    )}
                    <FieldError
                      errors={[{ message: errors.categoryId }]}
                      className="text-[0.8rem] leading-5"
                    />
                  </Field>

                  <Field data-invalid={Boolean(errors.fileType)}>
                    <FieldLabel htmlFor="product-file-type">
                      File type <span aria-hidden="true">*</span>
                    </FieldLabel>
                    <Select
                      items={PRODUCT_FILE_TYPE_OPTIONS.map((option) => ({
                        value: option.value,
                        label: option.label,
                      }))}
                      value={values.fileType || null}
                      onValueChange={(value) =>
                        updateValue(
                          "fileType",
                          typeof value === "string"
                            ? (value as ProductFileType)
                            : ""
                        )
                      }
                      disabled={submitting}
                    >
                      <SelectTrigger
                        id="product-file-type"
                        aria-invalid={Boolean(errors.fileType)}
                      >
                        <SelectValue placeholder="Select file type" />
                      </SelectTrigger>
                      <SelectContent>
                        {PRODUCT_FILE_TYPE_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldDescription className="text-xs leading-5">
                      Auto-detected from the digital product file you upload.
                    </FieldDescription>
                    <FieldError
                      errors={[{ message: errors.fileType }]}
                      className="text-[0.8rem] leading-5"
                    />
                  </Field>
                </div>

                <Field data-invalid={Boolean(errors.shortDescription)}>
                  <FieldLabel htmlFor="product-short-description">
                    Short description <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <Textarea
                    id="product-short-description"
                    rows={2}
                    placeholder="A concise one- or two-line summary for product cards."
                    value={values.shortDescription}
                    onChange={(event) =>
                      updateValue("shortDescription", event.target.value)
                    }
                    aria-invalid={Boolean(errors.shortDescription)}
                    disabled={submitting}
                    className="min-h-20 rounded-xl border-input bg-background/70 px-3.5 py-3 text-sm"
                  />
                  <div className="flex items-start justify-between gap-3">
                    <FieldError
                      errors={[{ message: errors.shortDescription }]}
                      className="text-[0.8rem] leading-5"
                    />
                    <FieldDescription className="ml-auto shrink-0 text-xs">
                      {values.shortDescription.trim().length}/300
                    </FieldDescription>
                  </div>
                </Field>

                <Field data-invalid={Boolean(errors.fullDescription)}>
                  <FieldLabel htmlFor="product-full-description">
                    Full description <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <Textarea
                    id="product-full-description"
                    rows={7}
                    placeholder="Describe what is included, who it is for, and how buyers can use it."
                    value={values.fullDescription}
                    onChange={(event) =>
                      updateValue("fullDescription", event.target.value)
                    }
                    aria-invalid={Boolean(errors.fullDescription)}
                    disabled={submitting}
                    className="min-h-40 rounded-xl border-input bg-background/70 px-3.5 py-3 text-sm"
                  />
                  <div className="flex items-start justify-between gap-3">
                    <FieldError
                      errors={[{ message: errors.fullDescription }]}
                      className="text-[0.8rem] leading-5"
                    />
                    <FieldDescription className="ml-auto shrink-0 text-xs">
                      {values.fullDescription.trim().length}/5000
                    </FieldDescription>
                  </div>
                </Field>
              </FieldGroup>
            </section>

            <section
              aria-labelledby="product-media-title"
              className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6"
            >
              <div className="mb-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
                  Media and files
                </p>
                <h2
                  id="product-media-title"
                  className="mt-1 font-display text-xl font-semibold text-foreground"
                >
                  Images and digital deliverable
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Images must be JPG, PNG, or WebP and 5 MB or smaller. The
                  digital product file must be 100 MB or smaller.
                </p>
              </div>

              <FieldGroup className="gap-5">
                <Field data-invalid={Boolean(errors.thumbnail)}>
                  <FieldLabel htmlFor="product-thumbnail">
                    {product
                      ? "Replace thumbnail (optional)"
                      : "Thumbnail image "}
                    {product ? null : <span aria-hidden="true">*</span>}
                  </FieldLabel>
                  {product && !files.thumbnail ? (
                    <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-secondary/30 p-3">
                      <div
                        role="img"
                        aria-label={`Current thumbnail for ${product.name}`}
                        className="h-16 w-24 shrink-0 rounded-lg bg-cover bg-center"
                        style={{
                          backgroundImage: `url(${getProductImageUrl(product.thumbnailUrl)})`,
                        }}
                      />
                      <p className="text-xs leading-5 text-muted-foreground">
                        Current thumbnail is kept unless you choose a
                        replacement.
                      </p>
                    </div>
                  ) : null}
                  <Input
                    id="product-thumbnail"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={(event) =>
                      updateFile("thumbnail", event.target.files?.[0] ?? null)
                    }
                    aria-invalid={Boolean(errors.thumbnail)}
                    disabled={submitting}
                    className={fileInputClassName}
                  />
                  <FieldDescription className="flex items-center gap-1.5 text-xs leading-5">
                    <ImageIcon className="size-3.5" aria-hidden="true" />
                    {files.thumbnail
                      ? `${files.thumbnail.name} (${formatFileSize(files.thumbnail.size)})`
                      : product
                        ? "Select a new JPG, PNG, or WebP image up to 5 MB."
                        : "Used as the main product card image."}
                  </FieldDescription>
                  <FieldError
                    errors={[{ message: errors.thumbnail }]}
                    className="text-[0.8rem] leading-5"
                  />
                </Field>

                <Field data-invalid={Boolean(errors.previewImages)}>
                  <FieldLabel htmlFor="product-preview-images">
                    {product
                      ? "Replace preview images (optional)"
                      : "Preview images "}
                    {product ? null : <span aria-hidden="true">*</span>}
                  </FieldLabel>
                  {product &&
                  product.previewImageUrls.length > 0 &&
                  files.previewImages.length === 0 ? (
                    <div className="space-y-2 rounded-xl border border-border/70 bg-secondary/30 p-3">
                      <p className="text-xs leading-5 text-muted-foreground">
                        Current preview images are kept unless you choose
                        replacements.
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {product.previewImageUrls.map((url, index) => (
                          <div
                            key={url}
                            role="img"
                            aria-label={`Current preview image ${index + 1} for ${product.name}`}
                            className="aspect-[4/3] rounded-lg bg-cover bg-center"
                            style={{
                              backgroundImage: `url(${getProductImageUrl(url)})`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <Input
                    id="product-preview-images"
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={(event) =>
                      updateFile(
                        "previewImages",
                        Array.from(event.target.files ?? [])
                      )
                    }
                    aria-invalid={Boolean(errors.previewImages)}
                    disabled={submitting}
                    className={fileInputClassName}
                  />
                  <FieldDescription className="text-xs leading-5">
                    {product
                      ? "Select up to 5 JPG, PNG, or WebP images to replace the current preview gallery."
                      : "Upload up to 5 images that show the product in use."}
                  </FieldDescription>
                  {files.previewImages.length > 0 ? (
                    <ul className="grid gap-1.5 rounded-xl bg-secondary/50 p-3 text-xs text-muted-foreground">
                      {files.previewImages.map((file, index) => (
                        <li
                          key={`${file.name}-${file.size}-${index}`}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="min-w-0 truncate text-foreground">
                            {file.name}
                          </span>
                          <span className="shrink-0">
                            {formatFileSize(file.size)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <FieldError
                    errors={[{ message: errors.previewImages }]}
                    className="text-[0.8rem] leading-5"
                  />
                </Field>

                <Field data-invalid={Boolean(errors.productFile)}>
                  <FieldLabel htmlFor="product-file">
                    {product
                      ? "Replace digital product file (optional)"
                      : "Digital product file "}
                    {product ? null : <span aria-hidden="true">*</span>}
                  </FieldLabel>
                  <Input
                    id="product-file"
                    type="file"
                    accept=".zip,.pdf,.psd,.fig,.mp4,.mp3,.epub"
                    onChange={(event) =>
                      handleProductFileChange(event.target.files?.[0] ?? null)
                    }
                    aria-invalid={Boolean(errors.productFile)}
                    disabled={submitting}
                    className={fileInputClassName}
                  />
                  <FieldDescription className="flex items-center gap-1.5 text-xs leading-5">
                    {files.productFile ? (
                      <>
                        <FileCheck2
                          className="size-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        {files.productFile.name} (
                        {formatFileSize(files.productFile.size)}). Stored
                        privately until purchase.
                      </>
                    ) : product ? (
                      <>
                        <FileCheck2
                          className="size-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        {product.fileName ?? "Current product file"} (
                        {formatFileSize(product.fileSizeBytes)}). Kept unless
                        you upload a replacement matching the selected file
                        type.
                      </>
                    ) : (
                      <>
                        <FileArchive className="size-3.5" aria-hidden="true" />
                        Allowed formats: ZIP, PDF, PSD, FIG, MP4, MP3, EPUB.
                      </>
                    )}
                  </FieldDescription>
                  <FieldError
                    errors={[{ message: errors.productFile }]}
                    className="text-[0.8rem] leading-5"
                  />
                </Field>
              </FieldGroup>
            </section>

            <section
              aria-labelledby="product-pricing-title"
              className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6"
            >
              <div className="mb-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
                  Pricing and discovery
                </p>
                <h2
                  id="product-pricing-title"
                  className="mt-1 font-display text-xl font-semibold text-foreground"
                >
                  Price and tags
                </h2>
              </div>

              <FieldGroup className="gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.regularPrice)}>
                    <FieldLabel htmlFor="product-regular-price">
                      Regular price (BDT) <span aria-hidden="true">*</span>
                    </FieldLabel>
                    <Input
                      id="product-regular-price"
                      type="text"
                      inputMode="decimal"
                      placeholder="e.g. 1500"
                      value={values.regularPrice}
                      onChange={(event) =>
                        updateValue("regularPrice", event.target.value)
                      }
                      aria-invalid={Boolean(errors.regularPrice)}
                      disabled={submitting}
                      className={inputClassName}
                    />
                    <FieldDescription className="text-xs leading-5">
                      Enter the full price in Bangladeshi Taka.
                    </FieldDescription>
                    <FieldError
                      errors={[{ message: errors.regularPrice }]}
                      className="text-[0.8rem] leading-5"
                    />
                  </Field>

                  <Field data-invalid={Boolean(errors.discountPrice)}>
                    <FieldLabel htmlFor="product-discount-price">
                      Discount price (BDT){" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </FieldLabel>
                    <Input
                      id="product-discount-price"
                      type="text"
                      inputMode="decimal"
                      placeholder="e.g. 1199"
                      value={values.discountPrice}
                      onChange={(event) =>
                        updateValue("discountPrice", event.target.value)
                      }
                      aria-invalid={Boolean(errors.discountPrice)}
                      disabled={submitting}
                      className={inputClassName}
                    />
                    <FieldDescription className="text-xs leading-5">
                      Leave empty if the product is not discounted. Must be
                      lower than the regular price.
                    </FieldDescription>
                    <FieldError
                      errors={[{ message: errors.discountPrice }]}
                      className="text-[0.8rem] leading-5"
                    />
                  </Field>
                </div>

                <Field data-invalid={Boolean(errors.tags)}>
                  <FieldLabel htmlFor="product-tags">
                    Tags <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <div className="relative">
                    <Tag
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      id="product-tags"
                      type="text"
                      placeholder="dashboard, saas, figma, ui kit"
                      value={values.tags}
                      onChange={(event) =>
                        updateValue("tags", event.target.value)
                      }
                      aria-invalid={Boolean(errors.tags)}
                      disabled={submitting}
                      className={cn(inputClassName, "pl-9")}
                    />
                  </div>
                  <FieldDescription className="text-xs leading-5">
                    Separate tags with commas. Up to 10 tags, 30 characters
                    each.
                  </FieldDescription>
                  <FieldError
                    errors={[{ message: errors.tags }]}
                    className="text-[0.8rem] leading-5"
                  />
                </Field>
              </FieldGroup>
            </section>
          </div>

          <aside className="space-y-6">
            <section
              aria-labelledby="product-file-summary-title"
              className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 xl:sticky xl:top-24"
            >
              <div className="mb-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
                  File summary
                </p>
                <h2
                  id="product-file-summary-title"
                  className="mt-1 font-display text-xl font-semibold text-foreground"
                >
                  Upload overview
                </h2>
              </div>

              <FieldGroup className="gap-5">
                <Field>
                  <FieldLabel htmlFor="product-file-size">File size</FieldLabel>
                  <Input
                    id="product-file-size"
                    type="text"
                    readOnly
                    value={
                      files.productFile
                        ? formatFileSize(files.productFile.size)
                        : product
                          ? formatFileSize(product.fileSizeBytes)
                          : ""
                    }
                    placeholder="Select a product file"
                    className="h-11 rounded-xl border-input bg-secondary/40 px-3.5 text-sm"
                  />
                  <FieldDescription className="text-xs leading-5">
                    {product
                      ? "Based on the selected replacement or kept product file."
                      : "Calculated from the digital product file you select."}
                  </FieldDescription>
                </Field>

                <dl className="space-y-3 border-t border-border/70 pt-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
                        <Clock3 className="size-3.5" aria-hidden="true" />
                        {product ? "Pending after save" : "Pending"}
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="font-medium text-foreground">
                      Private file
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Category</dt>
                    <dd className="max-w-44 truncate text-right font-medium text-foreground">
                      {selectedCategory?.label ??
                        product?.categoryName ??
                        "Not selected"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Preview images</dt>
                    <dd className="font-medium text-foreground">
                      {files.previewImages.length ||
                        product?.previewImageUrls.length ||
                        0}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-2 border-t border-border/70 pt-4">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={submitting}
                    className="h-11 w-full rounded-full text-sm font-semibold"
                  >
                    {submitting ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="size-4" aria-hidden="true" />
                    )}
                    {submitting
                      ? product
                        ? "Saving..."
                        : "Submitting..."
                      : product
                        ? "Save and submit for review"
                        : "Submit for review"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    onClick={resetForm}
                    disabled={submitting}
                    className="h-10 w-full rounded-full text-sm font-semibold text-muted-foreground"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    {product ? "Reset changes" : "Clear form"}
                  </Button>
                </div>
              </FieldGroup>
            </section>

            <div className="rounded-2xl border border-border/80 bg-card p-5 text-sm leading-6 text-muted-foreground">
              <p className="flex items-center gap-2 font-semibold text-foreground">
                <Upload className="size-4 text-violet" aria-hidden="true" />
                What happens next?
              </p>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-5">
                {product ? (
                  <>
                    <li>
                      Your changes are saved with Pending status and the listing
                      is hidden from public discovery.
                    </li>
                    <li>An Admin reviews the updated listing and files.</li>
                    <li>
                      If approved, the updated version becomes publicly visible
                      and purchasable.
                    </li>
                  </>
                ) : (
                  <>
                    <li>Your product is saved with Pending status.</li>
                    <li>An Admin reviews the listing and files.</li>
                    <li>
                      Approved, active products become visible and purchasable.
                    </li>
                  </>
                )}
              </ol>
            </div>
          </aside>
        </div>
      </form>
    </section>
  )
}
