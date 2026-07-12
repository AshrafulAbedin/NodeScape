import { useEffect, useState } from 'react'

export default function ConnectionsLayer({
  nodes,
  connections,
  connStart,
  mousePos,
  onRemoveConnection,
  zoom,
}) {
  const [dims, setDims] = useState({})
  const [hoveredIndex, setHoveredIndex] = useState(null)

  // Track the offsets and sizes of all nodes dynamically via a requestAnimationFrame loop
  useEffect(() => {
    let active = true
    const updateDims = () => {
      const next = {}
      nodes.forEach((node) => {
        const el = document.querySelector(`[data-node-id="${node.id}"]`)
        if (el) {
          next[node.id] = {
            x: el.offsetLeft,
            y: el.offsetTop,
            w: el.offsetWidth,
            h: el.offsetHeight,
          }
        } else {
          next[node.id] = {
            x: node.pos.x,
            y: node.pos.y,
            w: 288,
            h: 200,
          }
        }
      })

      setDims((prev) => {
        let changed = false
        const prevKeys = Object.keys(prev)
        const nextKeys = Object.keys(next)

        if (prevKeys.length !== nextKeys.length) {
          changed = true
        } else {
          for (let id of nextKeys) {
            if (
              !prev[id] ||
              prev[id].x !== next[id].x ||
              prev[id].y !== next[id].y ||
              prev[id].w !== next[id].w ||
              prev[id].h !== next[id].h
            ) {
              changed = true
              break
            }
          }
        }
        return changed ? next : prev
      })
    }

    const loop = () => {
      if (!active) return
      updateDims()
      requestAnimationFrame(loop)
    }

    loop()
    return () => {
      active = false
    }
  }, [nodes])

  // Get center point of a node
  const getCenter = (id) => {
    const d = dims[id]
    if (d) {
      return { x: d.x + d.w / 2, y: d.y + d.h / 2 }
    }
    // Fallback if node isn't measured yet
    const node = nodes.find((n) => n.id === id)
    if (node) {
      return { x: node.pos.x + 144, y: node.pos.y + 100 }
    }
    return { x: 0, y: 0 }
  }

  // Calculate Bezier control points, path, midpoint and tangent angle
  const getBezierData = (p1, p2) => {
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const adx = Math.abs(dx)
    const ady = Math.abs(dy)

    let cx1, cy1, cx2, cy2
    if (adx > ady) {
      // Horizontal separation flow
      cx1 = p1.x + dx * 0.5
      cy1 = p1.y
      cx2 = p2.x - dx * 0.5
      cy2 = p2.y
    } else {
      // Vertical separation flow
      cx1 = p1.x
      cy1 = p1.y + dy * 0.5
      cx2 = p2.x
      cy2 = p2.y - dy * 0.5
    }

    const path = `M ${p1.x} ${p1.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p2.x} ${p2.y}`

    // Calculate midpoint on Bezier curve (t = 0.5)
    const t = 0.5
    const mt = 1 - t
    const mx = mt * mt * mt * p1.x + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t * t * t * p2.x
    const my = mt * mt * mt * p1.y + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t * t * t * p2.y

    // Calculate tangent vector at t = 0.5 for arrow orientation
    const vx = 3 * mt * mt * (cx1 - p1.x) + 6 * mt * t * (cx2 - cx1) + 3 * t * t * (p2.x - cx2)
    const vy = 3 * mt * mt * (cy1 - p1.y) + 6 * mt * t * (cy2 - cy1) + 3 * t * t * (p2.y - cy2)
    const angle = Math.atan2(vy, vx) * 180 / Math.PI

    return { path, mx, my, angle }
  }

  return (
    <svg className="absolute inset-0 h-full w-full pointer-events-none z-[5]">
      {/* 1. Render all static connections */}
      {connections.map((c, i) => {
        const p1 = getCenter(c.from)
        const p2 = getCenter(c.to)
        if (!p1 || !p2) return null

        const { path, mx, my, angle } = getBezierData(p1, p2)
        const isHovered = hoveredIndex === i

        return (
          <g key={i} className="pointer-events-auto">
            {/* Broad invisible stroke for easy hover targeting */}
            <path
              d={path}
              fill="none"
              stroke="transparent"
              strokeWidth="20"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />

            {/* Glowing connection shadow (when hovered) */}
            {isHovered && (
              <path
                d={path}
                fill="none"
                stroke="rgb(var(--accent))"
                strokeWidth="6"
                strokeLinecap="round"
                className="opacity-40 blur-sm transition-all duration-150"
              />
            )}

            {/* Main connection line */}
            <path
              d={path}
              fill="none"
              stroke={isHovered ? "rgb(245, 158, 11)" : "rgb(var(--accent))"} // turns gold/amber on hover
              strokeWidth="3.5"
              strokeLinecap="round"
              className="transition-colors duration-150"
              style={{
                strokeDasharray: isHovered ? 'none' : 'none',
                opacity: isHovered ? 1 : 0.65,
              }}
            />

            {/* Midpoint directional arrow for step-by-step sequence direction */}
            {!isHovered && (
              <g
                transform={`translate(${mx}, ${my}) rotate(${angle})`}
                className="opacity-90 transition-opacity duration-150"
              >
                <path
                  d="M -6 -4.5 L 4 0 L -6 4.5 Z"
                  fill="rgb(var(--accent))"
                />
              </g>
            )}

            {/* Delete button (displays on hover) */}
            {isHovered && (
              <g
                transform={`translate(${mx}, ${my})`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemoveConnection(c.from, c.to)
                  setHoveredIndex(null)
                }}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Hover scale lives on an inner group: a CSS transform on the
                    outer one would override its translate attribute and
                    teleport the button to the SVG origin. */}
                <g className="transition-transform duration-150 hover:scale-110">
                  <circle r="9.5" fill="#f43f5e" />
                  <path
                    d="M -3 -3 L 3 3 M 3 -3 L -3 3"
                    stroke="white"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            )}
          </g>
        )
      })}

      {/* 2. Floating interactive link preview (connecting from source to current mouse cursor) */}
      {connStart && mousePos && (() => {
        const p1 = getCenter(connStart)
        if (!p1) return null
        const { path } = getBezierData(p1, mousePos)

        return (
          <g>
            <path
              d={path}
              fill="none"
              stroke="rgb(var(--accent))"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="6,6"
              className="opacity-75"
            />
            {/* Visual start ring anchor */}
            <circle
              cx={p1.x}
              cy={p1.y}
              r="6"
              fill="none"
              stroke="rgb(var(--accent))"
              strokeWidth="2.5"
              className="opacity-75"
            />
          </g>
        )
      })()}
    </svg>
  )
}
