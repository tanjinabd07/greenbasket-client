import HeroSection from "@/components/HeroSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import SpecialOffers from "@/components/SpecialOffers";
import WhyChooseUs from "@/components/WhyChooseUs";
import Testimonials from "@/components/Testimonials";
import Newsletter from "@/components/Newsletter";
import ScrollReveal from "@/components/ScrollReveal";

export default function Home() {
  return (
    <main>
      <HeroSection />

      <ScrollReveal>
        <FeaturedProducts />
      </ScrollReveal>

      <ScrollReveal>
        <SpecialOffers />
      </ScrollReveal>

      <ScrollReveal>
        <WhyChooseUs />
      </ScrollReveal>

      <Testimonials />

      <Newsletter />
    </main>
  );
}
