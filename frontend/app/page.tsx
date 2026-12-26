import Link from "next/link";
import type { CSSProperties } from "react";
import Logo from "./components/Logo";
import SiteFooter from "./components/SiteFooter";

const d = (ms: string) => ({ "--d": ms }) as CSSProperties;

/* ------------------------------------------------------------------ */
/*  Hero visual: the gateway drawn as a dark transit map               */
/* ------------------------------------------------------------------ */

const MAIN = "M70 56 V170 L130 230 H250";
const FAST = "L330 150 H450";
const BACKUP = "L330 310 H450 V400";

function Station({
  x,
  y,
  ring = "var(--color-ink)",
}: {
  x: number;
  y: number;
  ring?: string;
}) {
  return (
    <circle cx={x} cy={y} r="12" fill="#15151d" stroke={ring} strokeWidth="4" />
  );
}

function Label({
  x,
  y,
  name,
  note,
  anchor = "start",
}: {
  x: number;
  y: number;
  name: string;
  note: string;
  anchor?: "start" | "end" | "middle";
}) {
  return (
    <g textAnchor={anchor}>
      <text
        x={x}
        y={y}
        className="font-display"
        fontSize="17"
        fontWeight="700"
        fill="var(--color-ink)"
        letterSpacing="-0.3"
      >
        {name}
      </text>
      <text
        x={x}
        y={y + 17}
        fontFamily="var(--font-jetbrains)"
        fontSize="11"
        fill="var(--color-ink-2)"
      >
        {note}
      </text>
    </g>
  );
}

function RouteMap() {
  return (
    <figure className="card-tactile relative overflow-hidden">
      <svg
        viewBox="0 0 520 450"
        className="block w-full"
        role="img"
        aria-label="Request route: your app, semantic cache, complexity router, Groq or Gemini fallback, then the Postgres logbook"
      >
        {/* lines */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="9">
          <path d={MAIN} stroke="#3c3c52" />
          <path d={`M250 230 ${FAST}`} stroke="var(--color-sky)" />
          <path d={`M250 230 ${BACKUP}`} stroke="var(--color-tomato)" />
          <path d="M450 150 H486 V400 H450" stroke="var(--color-leaf)" />
          <path d="M70 170 H24 V56 H70" stroke="var(--color-sun)" strokeDasharray="2 14" strokeWidth="7" />
        </g>

        {/* packets travelling */}
        <g className="packet">
          <circle r="7" fill="var(--color-sun)" stroke="#09090c" strokeWidth="2.5">
            <animateMotion dur="4.2s" repeatCount="indefinite" path={`${MAIN} ${FAST} H486 V400 H450`} />
          </circle>
          <circle r="7" fill="var(--color-bubble)" stroke="#09090c" strokeWidth="2.5">
            <animateMotion dur="4.2s" begin="2.1s" repeatCount="indefinite" path={`${MAIN} ${BACKUP}`} />
          </circle>
        </g>

        {/* stations */}
        <Station x={70} y={56} />
        <Station x={70} y={170} ring="var(--color-sun)" />
        <rect x="226" y="214" width="48" height="32" rx="16" fill="#15151d" stroke="var(--color-ink)" strokeWidth="4" />
        <Station x={450} y={150} ring="var(--color-sky)" />
        <Station x={450} y={310} ring="var(--color-tomato)" />
        <Station x={450} y={400} ring="var(--color-leaf)" />

        {/* labels */}
        <Label x={96} y={52} name="your app" note="POST /v1/chat/completions" />
        <Label x={96} y={166} name="semantic cache" note="seen it? answer in ms" />
        <Label x={250} y={278} name="router" note="simple or complex" anchor="middle" />
        <Label x={428} y={122} name="groq" note="the fast lane" anchor="end" />
        <Label x={432} y={270} name="gemini" note="catches every 429" anchor="end" />
        <Label x={428} y={396} name="logbook" note="postgres, every trip" anchor="end" />
      </svg>
    </figure>
  );
}

/* ------------------------------------------------------------------ */

const STOPS = [
  {
    n: "01",
    color: "var(--color-sun)",
    title: "Semantic cache",
    body: "Prompts are compared by meaning, not spelling. Ask something close to what was asked before and the answer comes back without touching a model.",
  },
  {
    n: "02",
    color: "var(--color-sky)",
    title: "Complexity router",
    body: "Short, simple questions take the fast lane. Code, maths and long reasoning get the bigger model. You stop paying heavyweight prices for small talk.",
  },
  {
    n: "03",
    color: "var(--color-tomato)",
    title: "Automatic fallback",
    body: "Timeouts, 429s and 5xx outages are caught mid-request. Relay quietly reroutes to a backup model and your user never sees the hiccup.",
  },
  {
    n: "04",
    color: "var(--color-leaf)",
    title: "The logbook",
    body: "Every trip is written to PostgreSQL: provider, model, route, cache result, fallback and latency to the millisecond. Your dashboard reads from it live.",
  },
];

const FACTS = [
  ["providers", "groq, gemini"],
  ["fallback", "automatic, mid-request"],
  ["cache match", "cosine similarity"],
  ["audit trail", "postgresql"],
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-[0.95rem] font-medium text-ink-2 md:flex">
            <a href="#route" className="transition-colors hover:text-ink">How it travels</a>
            <a href="#stations" className="transition-colors hover:text-ink">Stations</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden text-[0.95rem] font-semibold text-ink-2 transition-colors hover:text-ink sm:inline">
              Sign in
            </Link>
            <Link href="/dashboard" className="btn btn-ink btn-sm">
              Open console
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-16 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="rise flex items-center gap-3 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-ink-2">
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="h-2 w-5 rounded-full bg-sun" />
                <span className="h-2 w-5 rounded-full bg-sky" />
                <span className="h-2 w-5 rounded-full bg-tomato" />
                <span className="h-2 w-5 rounded-full bg-leaf" />
              </span>
              an llm gateway
            </p>

            <h1 className="mt-6 font-display text-[clamp(3rem,7.4vw,5.9rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">
              <span className="rise block" style={d("80ms")}>Every prompt</span>
              <span className="rise block" style={d("180ms")}>finds its way</span>
              <span className="rise block" style={d("280ms")}>
                <span className="hl">home.</span>
              </span>
            </h1>

            <p
              className="rise mt-7 max-w-[30rem] text-[1.12rem] leading-[1.6] text-ink-2"
              style={d("380ms")}
            >
              Relay sits between your app and the model providers. It remembers
              answers, picks the right model for the job, and reroutes the
              moment a provider stumbles. One endpoint, no dead ends.
            </p>

            <div className="rise mt-9 flex flex-wrap items-center gap-4" style={d("480ms")}>
              <Link href="/signup" className="btn">
                Start routing, it&apos;s free <span className="arrow" aria-hidden="true">→</span>
              </Link>
              <a href="#route" className="btn btn-paper">
                See the route
              </a>
            </div>
          </div>

          <div className="rise lg:col-span-6" style={d("250ms")}>
            <RouteMap />
          </div>
        </div>
      </section>

      {/* Stations: one metro line, four stops */}
      <section id="stations" className="scroll-mt-20 border-y border-line bg-paper-2">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-sun">
              four stops, one line
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.1rem,4.4vw,3.4rem)] font-extrabold leading-[1] tracking-[-0.035em]">
              Fast when it can be. Careful when it has to be.
            </h2>
          </div>

          <ol id="route" className="relative mt-16 grid scroll-mt-28 gap-12 md:grid-cols-4 md:gap-8">
            <span aria-hidden="true" className="absolute left-[15px] top-2 bottom-2 w-[7px] rounded-full bg-line-2 md:left-2 md:right-2 md:top-[15px] md:bottom-auto md:h-[7px] md:w-auto" />
            {STOPS.map((s) => (
              <li key={s.n} className="group relative pl-14 md:pl-0">
                <span
                  className="absolute left-0 top-0 grid h-[37px] w-[37px] place-items-center rounded-full border-[4px] bg-surface transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:scale-110 md:relative"
                  style={{ borderColor: s.color }}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
                </span>
                <p className="font-mono text-[0.75rem] text-ink-3 md:mt-6">{s.n}</p>
                <h3 className="mt-1 font-display text-[1.45rem] font-bold tracking-[-0.02em]">
                  {s.title}
                </h3>
                <p className="mt-3 text-[0.98rem] leading-[1.65] text-ink-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* One endpoint */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[clamp(2.1rem,4.4vw,3.4rem)] font-extrabold leading-[1] tracking-[-0.035em]">
              Swap a pile of SDKs for one URL.
            </h2>
            <p className="mt-5 text-[1.05rem] leading-[1.65] text-ink-2">
              Point your app at Relay and keep the OpenAI-style request you
              already send. When Groq says 429, Relay simply says
              &ldquo;okay, Gemini then&rdquo; and carries on.
            </p>
            <dl className="mt-9 divide-y divide-line border-y border-line">
              {FACTS.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-6 py-3.5">
                  <dt className="font-mono text-[0.78rem] uppercase tracking-[0.1em] text-ink-3">{k}</dt>
                  <dd className="text-right font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="card-tactile overflow-hidden">
              <div className="flex items-center gap-2 border-b border-line-2 bg-surface-2 px-5 py-3.5">
                <span className="h-3 w-3 rounded-full bg-tomato" />
                <span className="h-3 w-3 rounded-full bg-sun" />
                <span className="h-3 w-3 rounded-full bg-leaf" />
                <span className="ml-3 font-mono text-[0.72rem] text-ink-3">terminal</span>
              </div>
              <pre className="overflow-x-auto p-6 font-mono text-[0.82rem] leading-[1.85] text-ink">
                <code>
                  <span className="text-ink-3">$ </span>
                  <span className="text-sun">curl</span> http://127.0.0.1:8000/v1/chat/completions \{"\n"}
                  {"    "}-H <span className="text-[#7ee2b3]">&quot;X-User-Email: you@relay.dev&quot;</span> \{"\n"}
                  {"    "}-d <span className="text-[#7ee2b3]">&apos;{"{"}&quot;messages&quot;:[{"{"}&quot;role&quot;:&quot;user&quot;,&quot;content&quot;:&quot;hi&quot;{"}"}]{"}"}&apos;</span>
                  {"\n\n"}
                  <span className="text-ink-3">{"{"}</span>{"\n"}
                  {"  "}<span className="text-[#94c2ff]">&quot;provider&quot;</span>: <span className="text-[#7ee2b3]">&quot;gemini&quot;</span>,{"\n"}
                  {"  "}<span className="text-[#94c2ff]">&quot;route_type&quot;</span>: <span className="text-[#7ee2b3]">&quot;simple&quot;</span>,{"\n"}
                  {"  "}<span className="text-[#94c2ff]">&quot;cache_hit&quot;</span>: <span className="text-bubble">false</span>,{"\n"}
                  {"  "}<span className="text-[#94c2ff]">&quot;fallback_used&quot;</span>: <span className="text-sun">true</span>,{"\n"}
                  {"  "}<span className="text-[#94c2ff]">&quot;latency_ms&quot;</span>: <span className="text-sun">412</span>{"\n"}
                  <span className="text-ink-3">{"}"}</span>
                </code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
