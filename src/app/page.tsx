import Approach from "@/components/Approach";
import CinematicBand from "@/components/CinematicBand";
import ClosingCTA from "@/components/ClosingCTA";
import CraftHouse from "@/components/CraftHouse";
import Destinations from "@/components/Destinations";
import Experiences from "@/components/Experiences";
import Footer from "@/components/Footer";
import EnterGate from "@/components/EnterGate";
import Hero from "@/components/Hero";
import KineticStrip from "@/components/KineticStrip";
import Nav from "@/components/Nav";
import Ornament from "@/components/Ornament";
import ScrollStatement from "@/components/ScrollStatement";
import StatsBand from "@/components/StatsBand";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <main className="bg-white">
      <EnterGate />
      <Nav />
      <Hero />
      <ScrollStatement />
      <KineticStrip />
      <Destinations />
      <Ornament />
      <Approach />
      <Ornament />
      <Experiences />
      <StatsBand />
      <CinematicBand />
      <CraftHouse />
      <Testimonials />
      <ClosingCTA />
      <Footer />
    </main>
  );
}
