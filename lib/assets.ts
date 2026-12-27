import { env } from "@/config/env"

/**
 * Resolves product/avatar asset paths. Seeded images live in the client
 * `public/images` folder, while seller-uploaded assets are served by the API
 * from `/uploads`.
 */
export function resolveAssetUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null
  }

  if (
    /^(https?:)?\/\//i.test(url) ||
    url.startsWith("data:") ||
    url.startsWith("blob:") ||
    url.startsWith("/images/")
  ) {
    return url
  }

  const path = url.startsWith("/") ? url : `/${url}`
  return `${env.apiBaseUrl}${path}`
}
