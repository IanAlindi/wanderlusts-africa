import Footer from "@/components/Footer";
import GivingCircle from "@/components/GivingCircle";
import MemberExperiences from "@/components/MemberExperiences";
import MembersHero from "@/components/MembersHero";
import MembershipBenefits from "@/components/MembershipBenefits";
import Nav from "@/components/Nav";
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
      <MembershipBenefits />
      <MemberExperiences />
      <GivingCircle />
      <Footer />
    </main>
  );
}
