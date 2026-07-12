export default function Icon({ name, className = '', style, fill = false, size }) {
  if (name === 'git_branch') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={{ width: size, height: size, ...style }}
      >
        <line x1="6" y1="9" x2="6" y2="15" />
        <circle cx="6" cy="6" r="2.5" fill="currentColor" />
        <circle cx="6" cy="18" r="2.5" fill="currentColor" />
        <circle cx="18" cy="6" r="2.5" fill="currentColor" />
        <path d="M6 14c0-3 3-5 8-5h4" />
      </svg>
    )
  }

  return (
    <span
      className={`msr ${className}`}
      style={{
        fontSize: size,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 500, 'GRAD' 0, 'opsz' 24`,
        ...style,
      }}
    >
      {name}
    </span>
  )
}
