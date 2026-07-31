import { Hero } from "@/components/landing/hero";
import { StatsSection } from "@/components/landing/stats-section";
import { WhySection } from "@/components/landing/why-section";
import { HowItWorks } from "@/components/landing/how-it-works";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <Hero />
      <StatsSection />
      <WhySection />
      <HowItWorks />
    </div>
  );
}