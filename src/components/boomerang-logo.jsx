/**
 * Boomerang custom logo SVG + wordmark
 */
export function BoomerangLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        viewBox="0 0 256 256"
        className="w-6 h-6 text-[#191919]"
        fill="currentColor"
      >
        <path d="M 144 256 L 27.598 256 L 144 139.598 Z" />
        <path d="M 256 207.5 L 200 256 L 200 56 L 0 56 L 48 0 L 256 0 Z" />
        <path d="M 0 204.402 L 0 112 L 92.402 112 Z" />
      </svg>
      <span className="text-[#191919] font-semibold text-base tracking-tight">
        Boomerang
      </span>
    </div>
  );
}
