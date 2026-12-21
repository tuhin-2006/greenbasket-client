import { CategoriesSection } from '@/components/home/CategoriesSection';
import { FeaturedProductsSection } from '@/components/home/FeaturedProductsSection';
import { FreshnessPromiseSection } from '@/components/home/FreshnessPromiseSection';
import { HeroSlider } from '@/components/home/HeroSlider';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { PopularStoresSection } from '@/components/home/PopularStoresSection';
import { SpecialOffersSection } from '@/components/home/SpecialOffersSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { WhyChooseSection } from '@/components/home/WhyChooseSection';

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      <HeroSlider />
      <CategoriesSection />
      <FeaturedProductsSection />
      <SpecialOffersSection />
      <WhyChooseSection />
      <HowItWorksSection />
      <PopularStoresSection />
      <FreshnessPromiseSection />
      <TestimonialsSection />
    </div>
  );
}
