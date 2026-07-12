import { useRef, useState } from 'react'

// SVG freehand layer. Captures pointer only while `drawing` is on, so nodes stay
// interactive otherwise. Finished strokes are lifted to the parent for erasing.
export default function DrawLayer({ drawing, strokes, onCommit, zoom }) {
  const svgRef = useRef(null)
  const [cur, setCur] = useState(null)

  const toLocal = (e) => {
    const r = svgRef.current.getBoundingClientRect()
    return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]
  }

  const down = (e) => {
    if (!drawing) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setCur([toLocal(e)])
  }
  const move = (e) => {
    if (!cur) return
    setCur((p) => [...p, toLocal(e)])
  }
  const up = () => {
    if (cur && cur.length > 1) onCommit(cur)
    setCur(null)
  }

  const asPoints = (pts) => pts.map((p) => p.join(',')).join(' ')

  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 h-full w-full"
      style={{ pointerEvents: drawing ? 'auto' : 'none', cursor: drawing ? 'crosshair' : 'default' }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
    >
      {strokes.map((pts, i) => (
        <polyline
          key={i}
          points={asPoints(pts)}
          fill="none"
          stroke="rgb(var(--accent))"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {cur && (
        <polyline
          points={asPoints(cur)}
          fill="none"
          stroke="rgb(var(--accent))"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
