import { cn } from "../../lib/cn";
import { Reveal } from "../craft/reveal";

type Props = {
  id?: string;
  title?: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

/** Consistent vertical rhythm and heading structure for every page section. */
export default function Section({
  id,
  title,
  intro,
  children,
  className,
}: Props) {
  return (
    <section
      id={id}
      className={cn(
        "mx-auto max-w-content scroll-mt-8 px-4 py-14 sm:scroll-mt-4 sm:px-6 sm:py-20",
        className,
      )}
    >
      {(title || intro) && (
        <Reveal as="div" className="mb-8">
          <header>
            {title ? (
              <h2 className="display display-section text-[clamp(1.625rem,3.4vw,2.5rem)] lower">
                {title}
              </h2>
            ) : null}
            {intro ? <div className="prose-body mt-3">{intro}</div> : null}
          </header>
        </Reveal>
      )}
      {/* The body follows a beat behind its heading, so the eye lands on the
          title first rather than on both at once. */}
      <Reveal index={1}>{children}</Reveal>
    </section>
  );
}
