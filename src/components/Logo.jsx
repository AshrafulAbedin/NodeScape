// NodeScape brand mark, inlined from public/nodescape-icon.svg so it scales
// crisply anywhere in the UI without a network fetch. Below 40px the detailed
// ridge strokes disappear, so we swap to the bolder favicon artwork
// (public/nodescape-favicon.svg) which is drawn for tiny sizes.
export default function Logo({ size = 32, className = '' }) {
  if (size < 40) {
    return (
      <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden="true">
        <rect width="512" height="512" rx="112" fill="#141C2E" />
        <g stroke="#8A97B0" strokeWidth="22" strokeLinecap="round" fill="none">
          <path d="M112 384 L272 192" />
          <path d="M272 192 L416 352" />
        </g>
        <g fill="#EDF2FA">
          <circle cx="112" cy="384" r="38" />
          <circle cx="272" cy="192" r="44" />
          <circle cx="416" cy="352" r="38" />
        </g>
        <circle cx="128" cy="140" r="52" fill="#F5B855" />
      </svg>
    )
  }

  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#141C2E" />
      <radialGradient id="ns-logo-glow" cx="0.32" cy="0.28" r="0.75">
        <stop offset="0" stopColor="#F5B855" stopOpacity="0.10" />
        <stop offset="1" stopColor="#F5B855" stopOpacity="0" />
      </radialGradient>
      <rect width="512" height="512" rx="112" fill="url(#ns-logo-glow)" />
      <g stroke="#7E8CA8" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M96 356 L176 236" />
        <path d="M176 236 L256 316" />
        <path d="M256 316 L352 180" />
        <path d="M352 180 L416 304" />
      </g>
      <path
        d="M160 128 L352 180"
        stroke="#F5B855"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1 16"
        opacity="0.55"
        fill="none"
      />
      <g fill="#EDF2FA">
        <circle cx="96" cy="356" r="14" />
        <circle cx="176" cy="236" r="14" />
        <circle cx="256" cy="316" r="14" />
        <circle cx="352" cy="180" r="17" />
        <circle cx="416" cy="304" r="14" />
      </g>
      <circle cx="160" cy="128" r="34" fill="none" stroke="#F5B855" strokeWidth="5" opacity="0.35" />
      <circle cx="160" cy="128" r="21" fill="#F5B855" />
    </svg>
  )
}
