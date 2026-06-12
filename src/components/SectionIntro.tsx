import { ArrowUpRight } from "./Icons";
import Reveal from "./motion/Reveal";

type SectionIntroProps = {
  eyebrow: string;
  heading: string;
  headingAccent?: string;
  body: string;
  action?: { label: string; href: string };
};

export default function SectionIntro({
  eyebrow,
  heading,
  headingAccent,
  body,
  action,
}: SectionIntroProps) {
  return (
    <header>
      <Reveal>
      <div className="flex items-center gap-6">
        <span className="h-px flex-1 bg-[#1a1a1a]/20" />
        <span className="font-serif text-base italic tracking-wide text-[#1a1a1a]/80">
          {eyebrow}
        </span>
        <span className="h-px flex-1 bg-[#1a1a1a]/20" />
      </div>

      <div className="mt-14 flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
        <h2 className="max-w-3xl font-serif text-[44px] leading-[1.05] tracking-tight sm:text-5xl lg:text-[64px]">
          <span className="block text-[#1a1a1a]">{heading}</span>
          {headingAccent ? (
            <span className="block text-[#1a1a1a]/30">{headingAccent}</span>
          ) : null}
        </h2>

        <div className="flex max-w-md flex-col items-start gap-6 lg:items-end lg:text-right">
          <p className="text-[15px] leading-relaxed text-[#1a1a1a]/75">
            {body}
          </p>
          {action ? (
            <a
              href={action.href}
              className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a]/80 px-6 py-2.5 text-sm font-medium text-[#1a1a1a] transition-colors hover:bg-[#1a1a1a] hover:text-[#faf8f4]"
            >
              {action.label}
              <ArrowUpRight className="size-4" />
            </a>
          ) : null}
        </div>
      </div>
      </Reveal>
    </header>
  );
}
