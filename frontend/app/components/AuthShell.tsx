import type { ReactNode } from "react";
import Link from "next/link";
import Logo from "./Logo";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export default function AuthShell({ title, subtitle, children, footer }: Props) {
  return (
    <main className="flex min-h-screen flex-col bg-paper text-ink">
      {/* Minimal top header */}
      <header className="mx-auto flex h-[68px] w-full max-w-6xl items-center justify-between px-6">
        <Logo />
        <Link
          href="/"
          className="font-mono text-[0.76rem] text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          ← back to home
        </Link>
      </header>

      {/* Centered auth form */}
      <section className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="card-tactile w-full max-w-[430px] p-8 sm:p-10">
          <h1 className="rise font-display text-[2.25rem] font-extrabold leading-[1.02] tracking-[-0.04em]">
            {title}
          </h1>
          <p className="rise mt-2.5 text-[0.98rem] text-ink-2" style={{ animationDelay: "70ms" }}>
            {subtitle}
          </p>
          <div className="rise mt-8" style={{ animationDelay: "140ms" }}>
            {children}
          </div>
          <div className="mt-8 border-t border-line pt-5 text-center text-[0.92rem] text-ink-2">
            {footer}
          </div>
        </div>
      </section>
    </main>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mb-5 flex gap-3 rounded-[12px] border-[1.5px] border-tomato/70 bg-tomato/12 px-4 py-3 text-[0.92rem] text-[#ffb4a4]"
    >
      <svg width="18" height="18" viewBox="0 0 20 20" className="mt-0.5 flex-none text-tomato" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <rect x="9" y="5" width="2" height="6.5" rx="1" fill="#09090c" />
        <circle cx="10" cy="14.3" r="1.2" fill="#09090c" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}
