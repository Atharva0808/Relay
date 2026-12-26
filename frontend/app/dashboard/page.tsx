"use client";

import { useState, useEffect, FormEvent, CSSProperties, ReactNode } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Logo, { LogoMark } from "../components/Logo";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface Stats {
    total_requests: number;
    cache_hits: number;
    cache_hit_rate_percent: number;
    fallbacks_triggered: number;
    avg_latency_ms: number;
}

interface LogEntry {
    id: number;
    prompt: string;
    answer: string;
    provider: string;
    model_used: string;
    route_type: string;
    cache_hit: boolean;
    fallback_used: boolean;
    latency_ms: number;
    created_at: string;
}

interface ChatResponse {
    answer: string;
    provider: string;
    model_used: string;
    route_type: string;
    cache_hit: boolean;
    fallback_used: boolean;
    latency_ms: number;
}

function greeting() {
    const h = new Date().getHours();
    if (h < 5) return "Burning the midnight oil";
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    if (h < 21) return "Good evening";
    return "Good night";
}

function fmtMs(ms: number) {
    return Math.round(ms).toLocaleString();
}

const SUGGESTIONS = [
    "What is the capital of India?",
    "Write Python code for binary search",
    "Explain semantic caching in simple words",
];

/* ---------- Lightweight markdown renderer (no italic, supports tables & code) ---------- */
function renderInline(text: string): ReactNode[] {
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
            return (
                <code
                    key={idx}
                    className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.84em] text-sun"
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
            return (
                <strong key={idx} className="font-bold text-ink">
                    {part.slice(2, -2)}
                </strong>
            );
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
            return (
                <span key={idx} className="font-semibold text-ink">
                    {part.slice(1, -1)}
                </span>
            );
        }
        return part;
    });
}

function FormattedAnswer({ text }: { text: string }) {
    const lines = text.replace(/\r\n/g, "\n").split("\n");
    const blocks: ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        // Blank line
        if (!line.trim()) {
            i++;
            continue;
        }

        // Fenced code block
        if (line.trim().startsWith("```")) {
            const lang = line.trim().slice(3).trim();
            const codeLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith("```")) {
                codeLines.push(lines[i]);
                i++;
            }
            if (i < lines.length) i++;
            blocks.push(
                <div key={`code-${i}`} className="overflow-hidden rounded-[12px] border border-line-2 bg-paper">
                    {lang && (
                        <div className="border-b border-line bg-surface-2 px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-wider text-ink-3">
                            {lang}
                        </div>
                    )}
                    <pre className="overflow-x-auto p-3.5 font-mono text-[0.82rem] leading-relaxed text-ink">
                        <code>{codeLines.join("\n")}</code>
                    </pre>
                </div>
            );
            continue;
        }

        // Markdown table
        if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
            const parseRow = (r: string) =>
                r
                    .trim()
                    .replace(/^\|/, "")
                    .replace(/\|$/, "")
                    .split("|")
                    .map((c) => c.trim());

            const headers = parseRow(line);
            i += 2;
            const rows: string[][] = [];
            while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
                rows.push(parseRow(lines[i]));
                i++;
            }
            blocks.push(
                <div key={`tbl-${i}`} className="overflow-x-auto rounded-[12px] border border-line-2">
                    <table className="w-full text-left text-[0.86rem]">
                        <thead className="border-b border-line-2 bg-surface-2 font-mono text-[0.7rem] uppercase tracking-wider text-ink-2">
                            <tr>
                                {headers.map((h, hi) => (
                                    <th key={hi} className="px-3.5 py-2.5 font-semibold">
                                        {renderInline(h)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line bg-paper/60">
                            {rows.map((r, ri) => (
                                <tr key={ri}>
                                    {r.map((cell, ci) => (
                                        <td key={ci} className="px-3.5 py-2.5 text-ink-2">
                                            {renderInline(cell)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
            continue;
        }

        // Heading
        const hMatch = line.match(/^(#{1,3})\s+(.*)$/);
        if (hMatch) {
            blocks.push(
                <h4 key={`h-${i}`} className="pt-1 font-display text-[1.05rem] font-bold text-ink">
                    {renderInline(hMatch[2])}
                </h4>
            );
            i++;
            continue;
        }

        // Bullet / numbered list
        if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
            const items: string[] = [];
            while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
                i++;
            }
            blocks.push(
                <ul key={`ul-${i}`} className="space-y-1.5 pl-4">
                    {items.map((it, idx) => (
                        <li key={idx} className="relative pl-2 text-ink/90 before:absolute before:-left-2.5 before:top-[0.6em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-sun">
                            {renderInline(it)}
                        </li>
                    ))}
                </ul>
            );
            continue;
        }

        // Paragraph
        blocks.push(
            <p key={`p-${i}`} className="text-ink/90">
                {renderInline(line)}
            </p>
        );
        i++;
    }

    return <div className="space-y-3 text-[0.94rem] leading-[1.68]">{blocks}</div>;
}

/* ---------- Redesigned Latest Trip telemetry card ---------- */
function TripCard({ r }: { r: ChatResponse }) {
    const [copied, setCopied] = useState(false);

    const copyAnswer = () => {
        navigator.clipboard.writeText(r.answer);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
    };

    const cells = [
        {
            label: "Provider",
            value: r.provider,
            dot: r.fallback_used ? "bg-tomato" : "bg-sky",
        },
        {
            label: "Route",
            value: r.route_type,
            dot: r.route_type === "simple" ? "bg-sky" : "bg-sun",
        },
        {
            label: "Cache",
            value: r.cache_hit ? "Hit" : "Miss",
            dot: r.cache_hit ? "bg-sun" : "bg-ink-3",
        },
        {
            label: "Fallback",
            value: r.fallback_used ? "Rescued" : "Standby",
            dot: r.fallback_used ? "bg-tomato" : "bg-leaf",
        },
    ];

    return (
        <div className="card-tactile rise overflow-hidden">
            {/* Top status bar */}
            <div className="flex items-center justify-between gap-3 border-b border-line-2 bg-surface-2 px-5 py-3">
                <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${r.cache_hit ? "bg-sun" : "bg-leaf"}`} />
                    <span className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-ink">
                        {r.cache_hit ? "Served from cache" : r.fallback_used ? "Delivered via fallback" : "Delivered live"}
                    </span>
                </div>
                <span className="font-mono text-[0.82rem] font-semibold tabular-nums text-sun">
                    {fmtMs(r.latency_ms)} ms
                </span>
            </div>

            {/* 2x2 non-truncating route telemetry grid */}
            <div className="grid grid-cols-2 divide-x divide-y divide-line border-b border-line-2 bg-paper-2/60 sm:grid-cols-4 sm:divide-y-0">
                {cells.map((c) => (
                    <div key={c.label} className="px-4 py-3">
                        <p className="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-ink-3">
                            {c.label}
                        </p>
                        <p className="mt-1 flex items-center gap-2 font-display text-[1rem] font-bold capitalize text-ink">
                            <span className={`h-2 w-2 flex-none rounded-full ${c.dot}`} />
                            <span>{c.value}</span>
                        </p>
                    </div>
                ))}
            </div>

            {/* Model + copy bar */}
            <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-2.5">
                <p className="truncate font-mono text-[0.74rem] text-ink-2" title={r.model_used}>
                    <span className="text-ink-3">model</span> · {r.model_used}
                </p>
                <button
                    type="button"
                    onClick={copyAnswer}
                    className="flex-none rounded-md border border-line-2 bg-surface-2 px-2.5 py-1 font-mono text-[0.68rem] text-ink-2 transition-colors hover:border-ink-2 hover:text-ink cursor-pointer"
                >
                    {copied ? "Copied" : "Copy"}
                </button>
            </div>

            {/* Clean formatted response body */}
            <div className="max-h-[360px] overflow-y-auto bg-surface p-5">
                <FormattedAnswer text={r.answer} />
            </div>
        </div>
    );
}

function Metric({
    label,
    value,
    unit,
    bar,
    note,
}: {
    label: string;
    value: string | number;
    unit?: string;
    bar: string;
    note: string;
}) {
    return (
        <div className="relative px-6 pb-6 pt-7">
            <span className={`absolute left-6 top-0 h-[5px] w-12 rounded-b-full ${bar}`} />
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-2">{label}</p>
            <p className="mt-3 font-display text-[2.5rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
                {value}
                {unit && <span className="ml-1 text-[1.05rem] font-bold tracking-normal text-ink-3">{unit}</span>}
            </p>
            <p className="mt-2 text-[0.84rem] text-ink-3">{note}</p>
        </div>
    );
}

export default function Home() {
    const { data: session, status } = useSession();
    const router = useRouter();

    const [prompt, setPrompt] = useState("");
    const [bypassCache, setBypassCache] = useState(false);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<ChatResponse | null>(null);
    const [runId, setRunId] = useState(0);
    const [stats, setStats] = useState<Stats | null>(null);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.replace("/login");
        }
    }, [status, router]);

    const fetchDashboardData = async () => {
        const email = session?.user?.email;
        if (!email) return;

        setRefreshing(true);
        setError(null);

        try {
            const headers = { "X-User-Email": email };
            const [statsRes, logsRes] = await Promise.all([
                fetch(`${API_BASE}/stats`, { headers, cache: "no-store" }),
                fetch(`${API_BASE}/logs?limit=15`, { headers, cache: "no-store" }),
            ]);

            if (!statsRes.ok || !logsRes.ok) {
                throw new Error("Stats ya logs fetch nahi ho paye.");
            }

            setStats(await statsRes.json());
            setLogs(await logsRes.json());
        } catch {
            setError(
                "Backend se connect nahi ho pa raha. Check karo ki FastAPI port 8000 par chal raha hai."
            );
        } finally {
            setRefreshing(false);
            setLoaded(true);
        }
    };

    useEffect(() => {
        if (status === "authenticated" && session?.user?.email) {
            const t = setTimeout(fetchDashboardData, 0);
            return () => clearTimeout(t);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, session?.user?.email]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || !session?.user?.email) return;

        setLoading(true);
        setError(null);

        try {
            const res = await fetch(`${API_BASE}/v1/chat/completions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-User-Email": session.user.email,
                },
                body: JSON.stringify({
                    messages: [{ role: "user", content: prompt }],
                    temperature: 0.7,
                    bypass_cache: bypassCache,
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.detail || "Request failed");
            }

            const data: ChatResponse = await res.json();
            setResult(data);
            setRunId((n) => n + 1);
            setPrompt("");
            await fetchDashboardData();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Kuch galat ho gaya");
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading" || !session) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-paper text-ink">
                <span className="animate-[spin_1.6s_linear_infinite]">
                    <LogoMark size={44} />
                </span>
                <p className="font-mono text-[0.8rem] text-ink-2">Checking your ticket…</p>
            </main>
        );
    }

    const firstName =
        session.user?.name?.split(" ")[0] || session.user?.email?.split("@")[0] || "friend";
    const maxLatency = Math.max(1, ...logs.map((l) => l.latency_ms));

    return (
        <div className="flex min-h-screen flex-col bg-paper text-ink">
            {/* Top bar */}
            <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
                <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-6">
                    <div className="flex items-center gap-4">
                        <Logo href="/" />
                        <span className="hidden h-6 w-px bg-line sm:block" />
                        <span className="hidden font-mono text-[0.75rem] uppercase tracking-[0.12em] text-ink-2 sm:block">
                            console
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="hidden max-w-[220px] truncate font-mono text-[0.75rem] text-ink-2 md:inline">
                            {session.user?.email}
                        </span>
                        <button
                            type="button"
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="btn btn-paper btn-sm"
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-12">
                {/* Greeting */}
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h1 className="rise font-display text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold leading-[0.98] tracking-[-0.04em]">
                            {greeting()}, <span className="hl">{firstName}</span>.
                        </h1>
                        <p className="rise mt-3 text-[1.05rem] text-ink-2" style={{ "--d": "100ms" } as CSSProperties}>
                            Here&apos;s how your prompts have been travelling.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={fetchDashboardData}
                        disabled={refreshing}
                        className="btn btn-sun btn-sm self-start md:self-auto"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            className={refreshing ? "animate-spin" : ""}
                        >
                            <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                            <path d="M21 3v5h-5" />
                        </svg>
                        {refreshing ? "Refreshing" : "Refresh numbers"}
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div role="alert" className="mt-8 flex items-start gap-3 rounded-[14px] border-[1.5px] border-tomato/70 bg-tomato/12 px-5 py-4 text-[#ffb4a4]">
                        <svg width="20" height="20" viewBox="0 0 20 20" className="mt-0.5 flex-none text-tomato" aria-hidden="true">
                            <circle cx="10" cy="10" r="9" fill="currentColor" />
                            <rect x="9" y="5" width="2" height="6.5" rx="1" fill="#09090c" />
                            <circle cx="10" cy="14.3" r="1.2" fill="#09090c" />
                        </svg>
                        <p className="text-[0.95rem]">{error}</p>
                    </div>
                )}

                {/* Metrics strip */}
                <section
                    aria-label="Gateway metrics"
                    className={`card-tactile mt-10 grid grid-cols-2 overflow-hidden lg:grid-cols-4 [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-line lg:[&>*:nth-child(-n+2)]:border-b-0 [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-line lg:[&>*:nth-child(2)]:border-r ${!loaded ? "animate-pulse" : ""}`}
                >
                    <Metric label="Total trips" value={stats?.total_requests ?? 0} bar="bg-ink" note="requests through relay" />
                    <Metric label="Cache hit rate" value={Math.round((stats?.cache_hit_rate_percent ?? 0) * 10) / 10} unit="%" bar="bg-sun" note={`${stats?.cache_hits ?? 0} answered from memory`} />
                    <Metric label="Rescues" value={stats?.fallbacks_triggered ?? 0} bar="bg-tomato" note="fallbacks that saved a request" />
                    <Metric label="Avg latency" value={fmtMs(stats?.avg_latency_ms ?? 0)} unit="ms" bar="bg-leaf" note="door to door" />
                </section>

                {/* Playground + Latest trip */}
                <section className="mt-14 grid items-start gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                        <h2 className="font-display text-[1.75rem] font-extrabold tracking-[-0.03em]">Send a prompt</h2>
                        <p className="mt-1 text-ink-2">Watch it pick a route and come back live.</p>

                        <form onSubmit={handleSubmit} className="card-tactile mt-6 p-2 transition-shadow focus-within:border-sun focus-within:shadow-[0_5px_0_#030305,0_0_0_4px_rgb(255_197_61/0.16)]">
                            <label htmlFor="prompt" className="sr-only">Prompt</label>
                            <textarea
                                id="prompt"
                                rows={5}
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                                        e.currentTarget.form?.requestSubmit();
                                    }
                                }}
                                placeholder="Ask anything. Try a quick fact, then try asking for code."
                                className="block w-full resize-none rounded-[14px] bg-transparent px-4 py-3.5 text-[1.02rem] leading-relaxed text-ink placeholder:text-ink-3 focus:outline-none"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-3 pb-2 pt-3">
                                <label className="flex cursor-pointer items-center gap-3 text-[0.9rem] font-medium text-ink-2">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={bypassCache}
                                        onClick={() => setBypassCache((v) => !v)}
                                        className="switch"
                                    />
                                    Skip the cache
                                </label>
                                <button type="submit" disabled={loading || !prompt.trim()} className="btn btn-sm">
                                    {loading ? (
                                        <>
                                            Routing
                                            <span className="hop flex gap-1" aria-hidden="true"><span /><span /><span /></span>
                                        </>
                                    ) : (
                                        <>
                                            Send it <span className="arrow" aria-hidden="true">→</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {SUGGESTIONS.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setPrompt(s)}
                                    className="rounded-[10px] border border-line-2 bg-surface px-3.5 py-2 text-[0.85rem] text-ink-2 transition-[transform,border-color,color] duration-150 hover:-translate-y-0.5 hover:border-sun hover:text-ink active:translate-y-0 cursor-pointer"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Latest trip */}
                    <div className="lg:col-span-6">
                        <h2 className="font-display text-[1.75rem] font-extrabold tracking-[-0.03em]">Latest trip</h2>
                        <p className="mt-1 text-ink-2">Route telemetry and response from your last request.</p>

                        <div className="mt-6">
                            {result ? (
                                <TripCard key={runId} r={result} />
                            ) : loading ? (
                                <div className="card-tactile flex min-h-[250px] flex-col items-center justify-center gap-4 p-8 text-center">
                                    <div className="hop flex gap-2 text-sun" aria-hidden="true"><span /><span /><span /></div>
                                    <p className="font-display text-[1.15rem] font-bold">On its way…</p>
                                    <p className="max-w-[17rem] text-[0.9rem] text-ink-2">Checking semantic cache, picking a lane, keeping a backup warm.</p>
                                </div>
                            ) : (
                                <div className="map-grid flex min-h-[250px] flex-col items-center justify-center rounded-[18px] border border-dashed border-line-2 p-8 text-center">
                                    <svg width="120" height="56" viewBox="0 0 120 56" fill="none" aria-hidden="true">
                                        <path d="M8 40 H44 L64 20 H112" stroke="var(--color-line-2)" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 12" />
                                        <circle cx="10" cy="40" r="7" fill="#15151d" stroke="var(--color-ink-2)" strokeWidth="3" />
                                        <circle cx="110" cy="20" r="7" fill="var(--color-sun)" stroke="#09090c" strokeWidth="2.5" />
                                    </svg>
                                    <p className="mt-4 font-display text-[1.15rem] font-bold">No trips yet</p>
                                    <p className="mt-1 max-w-[17rem] text-[0.9rem] text-ink-2">Send a prompt on the left to inspect its route and answer here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Logbook */}
                <section className="mt-16">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h2 className="font-display text-[1.75rem] font-extrabold tracking-[-0.03em]">The logbook</h2>
                            <p className="mt-1 text-ink-2">Your last 15 trips, straight from PostgreSQL.</p>
                        </div>
                        <span className="hidden font-mono text-[0.72rem] text-ink-3 sm:block">{logs.length} entries</span>
                    </div>

                    <div className="card-tactile mt-6 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-[0.9rem]">
                                <thead>
                                    <tr className="border-b border-line-2 bg-surface-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-2">
                                        <th className="px-5 py-3.5 font-medium">Prompt</th>
                                        <th className="px-5 py-3.5 font-medium">Provider / model</th>
                                        <th className="px-5 py-3.5 font-medium">Route</th>
                                        <th className="px-5 py-3.5 font-medium">Cache</th>
                                        <th className="px-5 py-3.5 font-medium">Fallback</th>
                                        <th className="px-5 py-3.5 font-medium">Latency</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {!loaded ? (
                                        [0, 1, 2].map((i) => (
                                            <tr key={i}>
                                                <td colSpan={6} className="px-5 py-4">
                                                    <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
                                                </td>
                                            </tr>
                                        ))
                                    ) : logs.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-5 py-14 text-center">
                                                <p className="font-display text-[1.15rem] font-bold">The logbook is blank</p>
                                                <p className="mt-1 text-ink-2">Abhi koi logs nahi hain. Upar se pehla prompt bhejo!</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        logs.map((log) => (
                                            <tr key={log.id} className="transition-colors hover:bg-surface-2/60">
                                                <td className="max-w-[280px] truncate px-5 py-4 font-medium text-ink" title={log.prompt}>
                                                    {log.prompt}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="font-semibold text-ink">{log.provider}</span>
                                                    <span className="block font-mono text-[0.72rem] text-ink-3">{log.model_used}</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="inline-flex items-center gap-2 capitalize">
                                                        <span className={`h-2.5 w-2.5 rounded-full ${log.route_type === "simple" ? "bg-sky" : "bg-sun"}`} />
                                                        {log.route_type}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    {log.cache_hit ? (
                                                        <span className="inline-flex items-center gap-2 font-semibold text-sun">
                                                            <span className="h-2.5 w-2.5 rounded-full bg-sun" /> Hit
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-2 text-ink-3">
                                                            <span className="h-2.5 w-2.5 rounded-full border-2 border-ink-3/50" /> Miss
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {log.fallback_used ? (
                                                        <span className="font-semibold text-tomato">Rescued</span>
                                                    ) : (
                                                        <span className="text-ink-3">Standby</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <span className="w-18 font-mono text-[0.8rem] tabular-nums text-ink-2">
                                                            {fmtMs(log.latency_ms)} ms
                                                        </span>
                                                        <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                                                            <span
                                                                className={`block h-full rounded-full ${log.cache_hit ? "bg-sun" : log.latency_ms > maxLatency * 0.66 ? "bg-tomato" : "bg-leaf"}`}
                                                                style={{ width: `${Math.max(6, (log.latency_ms / maxLatency) * 100)}%` }}
                                                            />
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
