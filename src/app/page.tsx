import CinematicBand from "@/components/CinematicBand";
import CraftHouse from "@/components/CraftHouse";
import Destinations from "@/components/Destinations";
import Experiences from "@/components/Experiences";
import Footer from "@/components/Footer";
import EnterGate from "@/components/EnterGate";
import Hero from "@/components/Hero";
import KineticStrip from "@/components/KineticStrip";
import Nav from "@/components/Nav";
import PlanForm from "@/components/PlanForm";
import ScrollStatement from "@/components/ScrollStatement";

export default function Home() {
  return (
    <main className="bg-white">
      <EnterGate />
      <Nav />
      <Hero />
      <ScrollStatement />
      <KineticStrip />
      <Destinations />
      <Experiences />
      <CinematicBand />
      <CraftHouse />
      <PlanForm />
      <Footer />
    </main>
  );
}
