import { GoldDivider } from "@/components/royal-ornaments";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
};

export function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <div className="mb-12 text-center sm:mb-16">
      <p className="mb-2 font-cinzel text-[10px] uppercase tracking-[0.3em] text-lightgold sm:text-xs sm:tracking-[0.38em]">
        {eyebrow}
      </p>
      <h2 className="font-display text-4xl font-semibold leading-tight text-gold-gradient sm:text-6xl">
        {title}
      </h2>
      <GoldDivider className="mx-auto mt-4" />
    </div>
  );
}
