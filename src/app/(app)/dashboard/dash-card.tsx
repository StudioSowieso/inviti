import type { ReactNode } from "react";

/** Blok van het dashboard: een titelbalk bovenin en daaronder de inhoud, zodat alle blokken er hetzelfde uitzien. */
export function DashCard({
  title,
  id,
  aside,
  className = "",
  bodyClassName = "",
  children,
}: {
  title: string;
  id?: string;
  /** Rechts in de titelbalk, bijvoorbeeld een link of teller. */
  aside?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`overflow-hidden rounded-[1.5rem] border border-line bg-paper shadow-[0_10px_40px_-24px_rgb(31_36_32/0.35)] ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-cream/70 px-5 py-4 sm:px-6">
        <h2 id={id} className="font-serif text-2xl font-medium">
          {title}
        </h2>
        {aside}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
