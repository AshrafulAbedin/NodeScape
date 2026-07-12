import { useRef, useState, useCallback } from 'react'

// A floating canvas card the user can drag around. Position is held locally for
// smooth dragging and lifted to the parent (via onMove) on release so it can be
// persisted.
export default function DraggableCard({
  initial,
  rotate = 0,
  z = 10,
  float = false,
  bare = false,
  zoom = 1,
  className = '',
  children,
  onFocus,
  onMove,
  nodeId,
  dragDisabled = false,
}) {
  const [pos, setPos] = useState(initial)
  const [dragging, setDragging] = useState(false)
  const drag = useRef(null)
  const posRef = useRef(initial)

  const setBoth = (p) => {
    posRef.current = p
    setPos(p)
  }

  const onPointerDown = useCallback(
    (e) => {
      if (dragDisabled) return
      // Don't start a drag from interactive controls inside the card.
      if (e.target.closest('[data-nodrag]')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { sx: e.clientX, sy: e.clientY, ox: posRef.current.x, oy: posRef.current.y }
      setDragging(true)
      onFocus?.()
    },
    [onFocus, dragDisabled],
  )

  const onPointerMove = useCallback(
    (e) => {
      if (!drag.current) return
      const { sx, sy, ox, oy } = drag.current
      // divide by zoom so 1px of pointer travel = 1px of canvas travel
      setBoth({ x: ox + (e.clientX - sx) / zoom, y: oy + (e.clientY - sy) / zoom })
    },
    [zoom],
  )

  const endDrag = useCallback(
    (e) => {
      if (!drag.current) return
      drag.current = null
      setDragging(false)
      onMove?.(posRef.current)
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {}
    },
    [onMove],
  )

  return (
    <div
      data-node-id={nodeId}
      className={`absolute select-none ${float && !dragging ? 'animate-floaty' : ''}`}
      style={{
        left: pos.x,
        top: pos.y,
        transform: `rotate(${dragging ? 0 : rotate}deg)`,
        zIndex: dragging ? 999 : z,
        cursor: dragDisabled ? 'default' : (dragging ? 'grabbing' : 'grab'),
        transition: dragging ? 'none' : 'transform 0.2s ease',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div
        className={`${
          bare ? '' : 'rounded-2xl border border-border bg-card shadow-widget'
        } ${dragging ? 'shadow-glow rounded-2xl' : ''} ${className}`}
      >
        {children}
      </div>
    </div>
  )
}
