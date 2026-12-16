import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactFooterSection } from './components/ContactFooterSection';

export default function App() {
  return (
    <div className="min-h-screen w-full bg-[#FDFCFA] text-[#171614]">
      <Navbar />
      <main>
        <HeroSection />
        <ProjectsSection />
      </main>
      <ContactFooterSection />
    </div>
  );
}
