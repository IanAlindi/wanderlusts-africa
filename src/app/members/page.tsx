import Footer from "@/components/Footer";
import GivingCircle from "@/components/GivingCircle";
import MembersAccessForm from "@/components/MembersAccessForm";
import MembersHero from "@/components/MembersHero";
import Nav from "@/components/Nav";
import PrivateCollection from "@/components/PrivateCollection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Members — The African Wanderlusts",
  description:
    "Private access to curated journeys, invitation-only experiences and concierge-led planning for The African Wanderlusts members.",
};

export default function MembersPage() {
  return (
    <main className="bg-white">
      <Nav />
      <MembersHero />
      <PrivateCollection />
      <MembersAccessForm />
      <GivingCircle />
      <Footer />
    </main>
  );
}
