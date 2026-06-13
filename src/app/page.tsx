import Approach from "@/components/Approach";
import CinematicBand from "@/components/CinematicBand";
import ClosingCTA from "@/components/ClosingCTA";
import CraftHouse from "@/components/CraftHouse";
import Destinations from "@/components/Destinations";
import Experiences from "@/components/Experiences";
import Fleet from "@/components/Fleet";
import Footer from "@/components/Footer";
import EnterGate from "@/components/EnterGate";
import Hero from "@/components/Hero";
import KineticStrip from "@/components/KineticStrip";
import Nav from "@/components/Nav";
import ScrollStatement from "@/components/ScrollStatement";
import StatsBand from "@/components/StatsBand";

export default function Home() {
  return (
    <main className="bg-white">
      <EnterGate />
      <Nav />
      <Hero />
      <ScrollStatement />
      <KineticStrip />
      <Destinations />
      <Approach />
      <Experiences />
      <StatsBand />
      <Fleet />
      <CinematicBand />
      <CraftHouse />
      <ClosingCTA />
      <Footer />
    </main>
  );
}
