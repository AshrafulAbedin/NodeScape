import { useState } from 'react'

// The user's signature icon. Uses /signature.png (their detective-cat artwork,
// dropped into /public) when available; falls back to a simple inline mark so
// the UI never shows a broken image before the file is added.
export default function SignatureMark({ size = 32, className = '' }) {
  const [broken, setBroken] = useState(false)

  if (!broken) {
    return (
      <img
        src="/signature.png"
        alt=""
        width={size}
        height={size}
        onError={() => setBroken(true)}
        className={className}
        style={{ objectFit: 'contain', display: 'block' }}
        draggable={false}
      />
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#182337" />
      <path d="M16 30 L20 17 L31 27 Z" fill="#c9d1dc" />
      <path d="M48 30 L44 17 L33 27 Z" fill="#7f8a9a" />
      <circle cx="32" cy="42" r="15" fill="#c3ccd8" />
      <path d="M32 27 a15 15 0 0 1 0 30 Z" fill="#8f99a8" />
      <ellipse cx="32" cy="27" rx="23" ry="5" fill="#dee4ec" />
      <path d="M21 27 C 22 14 42 14 43 27 Z" fill="#c2cad6" />
      <path d="M20.5 25 C 27 28 37 28 43.5 25 L44 27 C 37 30 27 30 20 27 Z" fill="#2f3644" />
      <circle cx="27" cy="42" r="1.9" fill="#141c2b" />
      <circle cx="37" cy="42" r="1.9" fill="#141c2b" />
    </svg>
  )
}
