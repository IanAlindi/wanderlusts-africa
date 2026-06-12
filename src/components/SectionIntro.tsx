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
        <p className="font-script text-3xl lowercase text-[#a4633a] sm:text-4xl">
          {eyebrow}
        </p>

        <div className="mt-6 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-3xl text-[40px] font-semibold lowercase leading-[1.04] tracking-tight text-[#1a1a1a] sm:text-5xl lg:text-[60px]">
            {heading}
            {headingAccent ? (
              <>
                {" "}
                <span className="text-[#a4633a]">{headingAccent}</span>
              </>
            ) : null}
          </h2>

          <div className="flex max-w-md flex-col items-start gap-6">
            <p className="text-[15px] leading-relaxed text-[#1a1a1a]/70">
              {body}
            </p>
            {action ? (
              <a
                href={action.href}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#1a1a1a]"
              >
                <span className="border-b border-[#1a1a1a]/30 pb-0.5 transition-colors duration-500 group-hover:border-[#a4633a] group-hover:text-[#a4633a]">
                  {action.label}
                </span>
                <ArrowUpRight className="size-4 transition-all duration-500 group-hover:translate-x-0.5 group-hover:text-[#a4633a]" />
              </a>
            ) : null}
          </div>
        </div>
      </Reveal>
    </header>
  );
}
