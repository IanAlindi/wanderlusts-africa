import CinematicBand from "@/components/CinematicBand";
import CraftHouse from "@/components/CraftHouse";
import Destinations from "@/components/Destinations";
import Experiences from "@/components/Experiences";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import IntroLoader from "@/components/IntroLoader";
import KineticStrip from "@/components/KineticStrip";
import Nav from "@/components/Nav";
import PlanForm from "@/components/PlanForm";
import ScrollStatement from "@/components/ScrollStatement";

export default function Home() {
  return (
    <main className="bg-white">
      <IntroLoader />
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
