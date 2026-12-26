import Link from "next/link";
import Logo from "./Logo";
import Skyline from "./Skyline";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "How it travels", href: "/#route" },
      { label: "Stations", href: "/#stations" },
      { label: "Open console", href: "/dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/signup" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-[#050507] text-ink">
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 pt-20 md:grid-cols-12">
        <div className="md:col-span-7">
          <Logo />
          <h2 className="mt-7 font-display text-[clamp(2.2rem,4.6vw,3.5rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Goodnight, outages.
          </h2>
          <p className="mt-4 max-w-md text-[1rem] leading-relaxed text-ink-2">
            While the city sleeps, Relay keeps routing your prompts, caching
            repeat questions, and catching provider failures mid-flight.
          </p>
          <div className="mt-8">
            <Link href="/dashboard" className="btn btn-sun">
              Open the console <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-10 md:col-span-5 md:pt-16"
        >
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-sun">
                {col.title}
              </p>
              <ul className="mt-4 space-y-3 text-[0.95rem]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Monochrome perspective city skyline (landing page only) */}
      <div className="mx-auto mt-12 max-w-7xl px-0">
        <Skyline className="w-full" />
      </div>

      <div className="border-t border-white/10 bg-[#040406]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 font-mono text-[0.72rem] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 relay. Every request, home safe.</span>
          <span>FastAPI · Next.js · PostgreSQL</span>
        </div>
      </div>
    </footer>
  );
}
