/**
 * Plain TypeScript validation for product create and update forms.
 *
 * No validation library is used. Each helper returns user-facing messages so
 * the form can render field errors and show a toast summary.
 */
import type { Product, ProductFileType } from "@/types/products"

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
]
export const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
export const MAX_PREVIEW_IMAGES = 5
export const MAX_PRODUCT_FILE_SIZE_BYTES = 100 * 1024 * 1024
export const MAX_TAGS = 10
export const MAX_TAG_LENGTH = 30

export const PRODUCT_FILE_TYPE_OPTIONS: {
  value: ProductFileType
  label: ProductFileType
  extensions: string[]
}[] = [
  { value: "ZIP", label: "ZIP", extensions: ["zip"] },
  { value: "PDF", label: "PDF", extensions: ["pdf"] },
  { value: "PSD", label: "PSD", extensions: ["psd"] },
  { value: "FIG", label: "FIG", extensions: ["fig"] },
  { value: "MP4", label: "MP4", extensions: ["mp4"] },
  { value: "MP3", label: "MP3", extensions: ["mp3"] },
  { value: "EPUB", label: "EPUB", extensions: ["epub"] },
]

export interface ProductFormValues {
  name: string
  categoryId: string
  shortDescription: string
  fullDescription: string
  regularPrice: string
  discountPrice: string
  tags: string
  fileType: ProductFileType | ""
}

export interface ProductFormFiles {
  thumbnail: File | null
  previewImages: File[]
  productFile: File | null
}

export type ProductFormField = keyof ProductFormValues | keyof ProductFormFiles

export type ProductFormErrors = Partial<Record<ProductFormField, string>>

export function getFileExtension(filename: string): string {
  const index = filename.lastIndexOf(".")
  return index >= 0 ? filename.slice(index + 1).toLowerCase() : ""
}

export function getProductFileTypeForFilename(
  filename: string
): ProductFileType | "" {
  const extension = getFileExtension(filename)
  return (
    PRODUCT_FILE_TYPE_OPTIONS.find((option) =>
      option.extensions.includes(extension)
    )?.value ?? ""
  )
}

export function formatPoishaForInput(poisha: number): string {
  const taka = Math.floor(poisha / 100)
  const paisa = poisha % 100
  return paisa === 0
    ? String(taka)
    : `${taka}.${String(paisa).padStart(2, "0")}`
}

function parseTakaToPoisha(value: string): number | null {
  const trimmed = value.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null
  }

  const [takaPart, paisaPart = ""] = trimmed.split(".")
  const amount = Number(takaPart) * 100 + Number(paisaPart.padEnd(2, "0"))
  return Number.isSafeInteger(amount) ? amount : null
}

export function parseTagsInput(value: string): string[] {
  const seen = new Set<string>()
  const tags: string[] = []

  for (const part of value.split(",")) {
    const tag = part.trim()
    if (!tag) continue

    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
  }

  return tags
}

function validateImageFile(file: File, label: string): string | null {
  const extension = getFileExtension(file.name)
  if (
    !ALLOWED_IMAGE_EXTENSIONS.includes(extension) ||
    (file.type && !ALLOWED_IMAGE_MIME_TYPES.includes(file.type))
  ) {
    return `${label} must be a JPG, PNG, or WebP image.`
  }

  if (file.size <= 0) {
    return `${label} cannot be empty.`
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `${label} must be 5 MB or smaller.`
  }

  return null
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function validateBaseFields(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {}

  const name = values.name.trim()
  if (!name) {
    errors.name = "Product name is required."
  } else if (name.length > 120) {
    errors.name = "Product name must be 120 characters or fewer."
  }

  if (!values.categoryId) {
    errors.categoryId = "Select an active category."
  }

  const shortDescription = values.shortDescription.trim()
  if (!shortDescription) {
    errors.shortDescription = "Short description is required."
  } else if (shortDescription.length > 300) {
    errors.shortDescription =
      "Short description must be 300 characters or fewer."
  }

  const fullDescription = values.fullDescription.trim()
  if (!fullDescription) {
    errors.fullDescription = "Full description is required."
  } else if (fullDescription.length > 5000) {
    errors.fullDescription =
      "Full description must be 5000 characters or fewer."
  }

  const regularPrice = parseTakaToPoisha(values.regularPrice)
  if (!values.regularPrice.trim()) {
    errors.regularPrice = "Regular price is required."
  } else if (regularPrice === null) {
    errors.regularPrice =
      "Enter a valid BDT amount with up to 2 decimal places."
  } else if (regularPrice <= 0) {
    errors.regularPrice = "Regular price must be greater than zero."
  }

  if (values.discountPrice.trim()) {
    const discountPrice = parseTakaToPoisha(values.discountPrice)
    if (discountPrice === null) {
      errors.discountPrice =
        "Enter a valid BDT amount with up to 2 decimal places."
    } else if (discountPrice <= 0) {
      errors.discountPrice = "Discount price must be greater than zero."
    } else if (
      regularPrice !== null &&
      regularPrice > 0 &&
      discountPrice >= regularPrice
    ) {
      errors.discountPrice =
        "Discount price must be lower than the regular price."
    }
  }

  const tags = parseTagsInput(values.tags)
  if (tags.length === 0) {
    errors.tags = "Add at least one tag."
  } else if (tags.length > MAX_TAGS) {
    errors.tags = `Use ${MAX_TAGS} tags or fewer.`
  } else if (tags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
    errors.tags = `Each tag must be ${MAX_TAG_LENGTH} characters or fewer.`
  }

  if (!values.fileType) {
    errors.fileType = "Select the product file type."
  }

  return errors
}

function validatePreviewImages(
  previewImages: File[],
  errors: ProductFormErrors
): void {
  if (previewImages.length === 0) {
    errors.previewImages = "At least one preview image is required."
  } else if (previewImages.length > MAX_PREVIEW_IMAGES) {
    errors.previewImages = `Upload at most ${MAX_PREVIEW_IMAGES} preview images.`
  } else {
    for (const [index, file] of previewImages.entries()) {
      const previewError = validateImageFile(file, `Preview image ${index + 1}`)
      if (previewError) {
        errors.previewImages = previewError
        break
      }
    }
  }
}

function validateSelectedProductFile(
  productFile: File,
  fileType: ProductFileType | "",
  errors: ProductFormErrors
): void {
  const extension = getFileExtension(productFile.name)
  const allowedOption = PRODUCT_FILE_TYPE_OPTIONS.find((option) =>
    option.extensions.includes(extension)
  )

  if (!allowedOption) {
    errors.productFile = "Upload a ZIP, PDF, PSD, FIG, MP4, MP3, or EPUB file."
  } else if (productFile.size <= 0) {
    errors.productFile = "Digital product file cannot be empty."
  } else if (productFile.size > MAX_PRODUCT_FILE_SIZE_BYTES) {
    errors.productFile = "Digital product file must be 100 MB or smaller."
  } else if (!fileType) {
    // Missing file type is reported on the file type field.
  } else if (fileType !== allowedOption.value) {
    const selectedOption = PRODUCT_FILE_TYPE_OPTIONS.find(
      (option) => option.value === fileType
    )
    errors.productFile = `Choose a ${selectedOption?.label ?? fileType} file to match the selected file type.`
  }
}

export function validateProductForm(
  values: ProductFormValues,
  files: ProductFormFiles
): ProductFormErrors {
  const errors = validateBaseFields(values)

  if (!files.thumbnail) {
    errors.thumbnail = "Thumbnail image is required."
  } else {
    const thumbnailError = validateImageFile(files.thumbnail, "Thumbnail image")
    if (thumbnailError) errors.thumbnail = thumbnailError
  }

  validatePreviewImages(files.previewImages, errors)

  if (!files.productFile) {
    errors.productFile = "Digital product file is required."
  } else {
    validateSelectedProductFile(files.productFile, values.fileType, errors)
  }

  return errors
}

export function validateProductUpdateForm(
  values: ProductFormValues,
  files: ProductFormFiles,
  product: Product
): ProductFormErrors {
  const errors = validateBaseFields(values)

  if (files.thumbnail) {
    const thumbnailError = validateImageFile(files.thumbnail, "Thumbnail image")
    if (thumbnailError) errors.thumbnail = thumbnailError
  }

  if (files.previewImages.length > 0) {
    if (files.previewImages.length > MAX_PREVIEW_IMAGES) {
      errors.previewImages = `Upload at most ${MAX_PREVIEW_IMAGES} preview images.`
    } else {
      for (const [index, file] of files.previewImages.entries()) {
        const previewError = validateImageFile(
          file,
          `Preview image ${index + 1}`
        )
        if (previewError) {
          errors.previewImages = previewError
          break
        }
      }
    }
  }

  if (files.productFile) {
    validateSelectedProductFile(files.productFile, values.fileType, errors)
  } else if (values.fileType && values.fileType !== product.fileType) {
    errors.productFile =
      "Upload a new digital product file matching the selected file type."
  }

  return errors
}
