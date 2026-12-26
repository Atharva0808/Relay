import Link from "next/link";

type LogoProps = {
  href?: string;
  className?: string;
};

/** Two stations joined by a line: a prompt leaving, an answer arriving. */
export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 24V14a6 6 0 0 1 6-6h10"
        stroke="var(--color-tomato)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="8" cy="24" r="5" fill="var(--color-sun)" stroke="#09090c" strokeWidth="2.2" />
      <circle cx="25" cy="8" r="4.5" fill="var(--color-ink)" stroke="#09090c" strokeWidth="2.2" />
    </svg>
  );
}

export default function Logo({ href = "/", className = "" }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="relay home"
      className={`group inline-flex items-center gap-2 text-ink ${className}`}
    >
      <span className="transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:-rotate-12">
        <LogoMark />
      </span>
      <span className="font-display text-[1.45rem] font-extrabold leading-none tracking-[-0.04em]">
        relay
      </span>
    </Link>
  );
}
