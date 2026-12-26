/**
 * Monochrome 3D-perspective city skyline matching the exact architectural
 * silhouette provided for the landing page footer.
 */
export default function Skyline({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none overflow-hidden ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/skyline.svg"
        alt=""
        className="block h-auto w-full min-w-[760px] object-cover object-bottom"
      />
    </div>
  );
}
