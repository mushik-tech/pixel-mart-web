import { CategoryGrid } from "@/components/home/category-grid"
import { CustomerReviews } from "@/components/home/customer-reviews"
import { FeaturedCreators } from "@/components/home/featured-creators"
import { FeaturedProducts } from "@/components/home/featured-products"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { SellerCta } from "@/components/home/seller-cta"
import { TrendingProducts } from "@/components/home/trending-products"
import { WhyChoose } from "@/components/home/why-choose"
import { getHomepageData } from "@/lib/mock/homepage"

export default function HomePage() {
  const {
    categories,
    featuredProducts,
    trendingProducts,
    featuredCreators,
    reviews,
    reviewSummary,
    searchSuggestions,
  } = getHomepageData()

  return (
    <>
      <Hero searchSuggestions={searchSuggestions} />
      <CategoryGrid categories={categories} />
      <FeaturedProducts products={featuredProducts} />
      <TrendingProducts products={trendingProducts} />
      <FeaturedCreators creators={featuredCreators} />
      <WhyChoose
        reviewerAvatars={reviews.map((review) => review.reviewerAvatarUrl)}
      />
      <HowItWorks />
      <CustomerReviews reviews={reviews} summary={reviewSummary} />
      <SellerCta />
    </>
  )
}
