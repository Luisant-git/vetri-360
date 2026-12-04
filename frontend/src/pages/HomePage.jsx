import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/home/HeroSection';
import StatsBar from '../components/home/StatsBar';
import ServicesSection from '../components/home/ServicesSection';
import AiCounsellorSection from '../components/home/AiCounsellorSection';
import JourneySection from '../components/home/JourneySection';
import HowItWorksSection from '../components/home/HowItWorksSection';
import EnquirySection from '../components/home/EnquirySection';
import FaqSection from '../components/home/FaqSection';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8FF]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <StatsBar />
        <ServicesSection />
        <AiCounsellorSection />
        <JourneySection />
        <HowItWorksSection />
        <EnquirySection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
