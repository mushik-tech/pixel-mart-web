import { CategoryGrid } from "@/components/home/category-grid"
import { CustomerReviews } from "@/components/home/customer-reviews"
import { FeaturedCreators } from "@/components/home/featured-creators"
import { FeaturedProducts } from "@/components/home/featured-products"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { SellerCta } from "@/components/home/seller-cta"
import { TrendingProducts } from "@/components/home/trending-products"
import { WhyChoose } from "@/components/home/why-choose"
import { fetchServerApi } from "@/lib/api/server"
import { getHomepageData } from "@/lib/mock/homepage"
import type { HomepageSectionsData } from "@/types/homepage"

export const dynamic = "force-dynamic"

const emptySections: HomepageSectionsData = {
  featuredProducts: [],
  trendingProducts: [],
  featuredCreators: [],
}

export default async function HomePage() {
  const { categories, reviews, reviewSummary, searchSuggestions } =
    getHomepageData()

  let sections = emptySections

  try {
    sections = await fetchServerApi<HomepageSectionsData>("/api/home")
  } catch {
    // Keep the rest of the home page usable; dynamic sections show their
    // empty states when the API is unavailable.
  }

  return (
    <>
      <Hero searchSuggestions={searchSuggestions} />
      <CategoryGrid categories={categories} />
      <FeaturedProducts products={sections.featuredProducts} />
      <TrendingProducts products={sections.trendingProducts} />
      <FeaturedCreators creators={sections.featuredCreators} />
      <WhyChoose
        reviewerAvatars={reviews.map((review) => review.reviewerAvatarUrl)}
      />
      <HowItWorks />
      <CustomerReviews reviews={reviews} summary={reviewSummary} />
      <SellerCta />
    </>
  )
}
