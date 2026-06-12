import CraftHouse from "@/components/CraftHouse";
import Destinations from "@/components/Destinations";
import Experiences from "@/components/Experiences";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Nav from "@/components/Nav";
import PlanForm from "@/components/PlanForm";

export default function Home() {
  return (
    <main className="bg-white">
      <Nav />
      <Hero />
      <Destinations />
      <Experiences />
      <CraftHouse />
      <PlanForm />
      <Footer />
    </main>
  );
}
