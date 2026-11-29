import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "./icons";
import { Logo } from "./logo";

export function FlowHeader({
  title,
  backHref = "/dashboard",
  backLabel = "Dashboard",
  children,
}: {
  title: string;
  backHref?: string;
  backLabel?: string;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper py-2 pr-4 pl-2.5 text-sm font-medium hover:bg-sage/60"
        >
          <ChevronLeftIcon width={18} height={18} />
          <span className="hidden sm:inline">{backLabel}</span>
          <span className="sm:hidden">Terug</span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-1">
          <Logo className="hidden w-28 text-ink sm:block" />
          <span className="hidden h-5 w-px bg-line sm:block" />
          <h1 className="truncate font-serif text-xl font-medium">{title}</h1>
        </div>
        {children}
      </div>
    </header>
  );
}
