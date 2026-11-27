import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-white/70 pb-20 md:pb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Flatmate logo"
              className="h-7 w-7 rounded-lg object-contain"
            />
            <span className="font-heading text-sm font-semibold text-slate-900">
              Flatmate
            </span>
          </div>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-500">
            Rooms, flats, and compatible flatmates across Pokhara. Contact
            details stay private until a request is accepted.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-900">
            Browse
          </Link>
          <Link href="/map" className="hover:text-slate-900">
            Map
          </Link>
          <Link href="/flatmates" className="hover:text-slate-900">
            Flatmates
          </Link>
          <Link href="/dashboard" className="hover:text-slate-900">
            Dashboard
          </Link>
          <span className="font-mono tabular-nums text-slate-400">
            Pokhara · 2026
          </span>
        </div>
      </div>
    </footer>
  );
}
