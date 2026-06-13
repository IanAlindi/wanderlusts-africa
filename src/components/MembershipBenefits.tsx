import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";

const benefits = [
  {
    title: "Priority Private Trip Planning",
    body: "Your inquiry is routed to a senior planner with a one-business-day response, then handled by a single point of contact end-to-end.",
  },
  {
    title: "Invitation-Only Journeys",
    body: "A small calendar of curated departures — Grand Prix weekends, harvest dinners, private safari concessions — opened to members first.",
  },
  {
    title: "Early Access to Limited Packages",
    body: "Releases of seasonal villas, charter routes and host-led itineraries reach members before public availability.",
  },
  {
    title: "Concierge-Style Support",
    body: "In-trip support across time zones — restaurant adjustments, weather pivots, transfers and the small details that protect a private journey.",
  },
];

export default function MembershipBenefits() {
  return (
    <section
      id="membership-access"
      className="mx-auto max-w-[1440px] px-8 py-28"
    >
      <SectionIntro
        eyebrow="membership access"
        heading="What Membership"
        headingAccent="Gives You"
        body="The African Wanderlusts membership is a quiet relationship — built around access, response time and the kind of planning that does not appear on a public site."
      />

      <ul className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {benefits.map((b, i) => {
          const featured = i === 1;
          return (
            <li key={b.title}>
            <Reveal
              delay={i * 0.1}
              className={`flex h-full flex-col gap-6 rounded-2xl border p-7 transition-colors ${
                featured
                  ? "border-[#1a1a1a] bg-[#1a1a1a] text-[#faf8f4]"
                  : "border-[#1a1a1a]/15 bg-white/60 text-[#1a1a1a]"
              }`}
            >
              <p
                className={`font-serif text-sm italic ${
                  featured ? "text-[#faf8f4]/60" : "text-[#1a1a1a]/45"
                }`}
              >
                0{i + 1}
              </p>
              <h3 className="font-serif text-2xl leading-tight tracking-tight">
                {b.title}
              </h3>
              <p
                className={`text-sm leading-relaxed ${
                  featured ? "text-[#faf8f4]/75" : "text-[#1a1a1a]/65"
                }`}
              >
                {b.body}
              </p>
            </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
