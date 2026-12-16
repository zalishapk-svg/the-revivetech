import React from "react";
import { HeroSlider } from "./HeroSlider";
import { FeaturedProducts } from "./FeaturedProducts";
import { TrendingCategories } from "./TrendingCategories";
import { SecondSlider } from "./SecondSlider";
import { DynamicCollectionSections } from "./DynamicCollectionSections";
import { CollectionCarouselSection } from "./CollectionCarouselSection";
import { SingleBanner } from "./SingleBanner";
import { PromotionalMarquee } from "./PromotionalMarquee";
import { CustomerReviews } from "./CustomerReviews";
import { LatestBlog } from "./LatestBlog";
import { WhyChooseUs } from "./WhyChooseUs";
import { FAQSection } from "./FAQSection";

export const HomePage: React.FC = () => {
  return (
    <div className="w-full bg-[#161616] text-slate-100">
      {/* 1. HERO SLIDER */}
      <HeroSlider />

      {/* Promotional Green Tilted Marquee Banner */}
      <PromotionalMarquee />

      {/* 2. FEATURED PRODUCTS */}
      <FeaturedProducts />

      {/* 3. TRENDING HARDWARE CATEGORIES */}
      <TrendingCategories />

      {/* Dynamic Shopify Collection Product Carousels - Batch 1 */}
      <DynamicCollectionSections startIndex={0} count={3} />

      {/* 5. PROMOTIONAL SLIDER (Second Slider: EasySMX & Andaseat) */}
      <SecondSlider />

      {/* 6. IEMs (Replaces Flash Sale Hardware) */}
      <CollectionCarouselSection
        handle="iems-1"
        title="IEMs"
        viewAllText="Explore IEMs"
      />

      {/* 8. SOLO IMAGE SLIDER */}
      <SingleBanner />

      {/* Collection Product Carousels - Batch 2 */}
      <div className="space-y-4">
        <CollectionCarouselSection
          handle="gaming-chairs"
          title="Gaming Chairs"
          viewAllText="Explore Gaming Chairs"
        />
        <CollectionCarouselSection
          handle="speaker"
          title="Speakers"
          viewAllText="Explore Speakers"
        />
        <CollectionCarouselSection
          handle="gaming-tables"
          title="Gaming Desks"
          viewAllText="Explore Gaming Desks"
        />
        <CollectionCarouselSection
          handle="steering-wheels"
          title="Steering Wheels"
          viewAllText="Explore Steering Wheels"
        />
      </div>

      {/* Why Choose Us Trust Badges */}
      <WhyChooseUs />

      {/* 11. CUSTOMER REVIEWS */}
      <CustomerReviews />

      {/* 12. BLOGS */}
      <LatestBlog />

      {/* FAQ Accordion */}
      <FAQSection />
    </div>
  );
};

