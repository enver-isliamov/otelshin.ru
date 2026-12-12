import HeroSection from "@/components/hero-section"
import ScenariosStrip from "@/components/scenarios-strip"
import TargetAudience from "@/components/target-audience"
import WhyChooseUs from "@/components/why-choose-us"
import AboutCompany from "@/components/about-company"
import StorageComparison from "@/components/storage-comparison"
import PricingSection from "@/components/pricing-section"
import FAQSection from "@/components/faq-section"
import AdditionalInfo from "@/components/additional-info"
import Testimonials from "@/components/testimonials"
import ContactCTA from "@/components/contact-cta"

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ScenariosStrip />
      <TargetAudience />
      <WhyChooseUs />
      <AboutCompany />
      <StorageComparison />
      <PricingSection />
      <FAQSection />
      <AdditionalInfo />
      <Testimonials />
      <ContactCTA />
    </>
  )
}
