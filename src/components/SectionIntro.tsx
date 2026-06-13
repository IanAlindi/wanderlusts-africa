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
        <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
          {eyebrow}
        </p>

        <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-3xl font-serif text-[42px] leading-[1.06] tracking-tight text-[#1a1a1a] sm:text-5xl lg:text-[62px]">
            {heading}
            {headingAccent ? (
              <>
                {" "}
                <span className="italic text-[#1a1a1a]/40">{headingAccent}</span>
              </>
            ) : null}
          </h2>

          <div className="flex max-w-md flex-col items-start gap-7">
            <p className="text-[15px] leading-relaxed text-[#1a1a1a]/65">
              {body}
            </p>
            {action ? (
              <a
                href={action.href}
                className="group inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#1a1a1a]"
              >
                <span className="border-b border-[#1a1a1a]/25 pb-1 transition-colors duration-700 group-hover:border-[#8c734b] group-hover:text-[#8c734b]">
                  {action.label}
                </span>
                <ArrowUpRight className="size-3.5 transition-all duration-700 group-hover:translate-x-0.5 group-hover:text-[#8c734b]" />
              </a>
            ) : null}
          </div>
        </div>
      </Reveal>
    </header>
  );
}
