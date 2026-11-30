import { HeroSection } from '@/components/home/hero-section';
import { LiveMarketTicker } from '@/components/home/live-market-ticker';
import { InvestorsStrip } from '@/components/shared/investors-strip';
import { PortfolioSection } from '@/components/home/portfolio-section';
import { EarnSection } from '@/components/home/earn-section';
import { StakingCalculatorSection } from '@/components/home/staking-calculator';
import { ExploreSection } from '@/components/home/explore-section';
import { TestimonialsSection } from '@/components/home/testimonials-section';
import { GetStartedSection } from '@/components/home/get-started-section';
import { LatestNewsSection } from '@/components/home/latest-news-section';
import { DownloadSection } from '@/components/home/download-section';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <LiveMarketTicker />
      <InvestorsStrip description="Finance Flow has been featured on" />
      <PortfolioSection />
      <EarnSection />
      <StakingCalculatorSection />
      <ExploreSection />
      <TestimonialsSection />
      <GetStartedSection />
      <LatestNewsSection />
      <DownloadSection />
    </>
  );
}
