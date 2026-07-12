import { useState } from 'react'
import Icon from './Icon.jsx'
import { NODE_TYPES, typeMeta } from '../nodeTypes.js'

export default function Dock({ activeType, onAdd, onPickType, drawing, onToggleDraw, onErase, zoom, onZoom, connectMode, onToggleConnect }) {
  const [menu, setMenu] = useState(false)
  const meta = typeMeta(activeType)

  return (
    <div className="pointer-events-auto absolute bottom-6 left-1/2 z-[600] -translate-x-1/2">
      {/* node-type picker popover */}
      {menu && (
        <div className="absolute bottom-full left-1/2 mb-3 grid w-56 -translate-x-1/2 grid-cols-2 gap-1.5 rounded-2xl border border-border bg-surface/95 p-2 shadow-widget backdrop-blur animate-fadein">
          {NODE_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onPickType(t.id)
                onAdd(t.id)
                setMenu(false)
              }}
              className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-ink transition hover:bg-accent/15"
            >
              <Icon name={t.icon} size={18} className="text-accent2" /> {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1 rounded-2xl border border-border bg-surface/85 p-1.5 shadow-widget backdrop-blur">
        <button
          onClick={() => onAdd(activeType)}
          title={`Add ${meta.label} node`}
          className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-sm font-bold text-white shadow-glow transition hover:brightness-110"
        >
          <Icon name="add" size={18} /> {meta.label}
        </button>

        <button
          onClick={() => setMenu((m) => !m)}
          title="All node types"
          className={`grid h-9 w-9 place-items-center rounded-xl transition ${
            menu ? 'bg-accent/20 text-ink' : 'text-muted hover:bg-white/5 hover:text-ink'
          }`}
        >
          <Icon name="apps" size={20} />
        </button>

        <span className="mx-1 h-6 w-px bg-border" />

        <button
          onClick={onToggleConnect}
          title="Connect nodes"
          className={`grid h-9 w-9 place-items-center rounded-xl transition ${
            connectMode ? 'bg-accent text-white' : 'text-muted hover:bg-white/5 hover:text-ink'
          }`}
        >
          <Icon name="git_branch" size={20} />
        </button>
        <button
          onClick={onToggleDraw}
          title="Freehand draw"
          className={`grid h-9 w-9 place-items-center rounded-xl transition ${
            drawing ? 'bg-accent text-white' : 'text-muted hover:bg-white/5 hover:text-ink'
          }`}
        >
          <Icon name="draw" size={20} />
        </button>
        <button
          onClick={onErase}
          title="Erase drawings"
          className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-white/5 hover:text-ink"
        >
          <Icon name="ink_eraser" size={20} />
        </button>

        <span className="mx-1 h-6 w-px bg-border" />

        <button
          onClick={() => onZoom(-0.1)}
          title="Zoom out"
          className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-white/5 hover:text-ink"
        >
          <Icon name="zoom_out" size={20} />
        </button>
        <button
          onClick={() => onZoom(0)}
          title="Reset zoom"
          className="min-w-[3rem] rounded-xl px-1 py-1.5 text-xs font-bold text-muted transition hover:bg-white/5 hover:text-ink"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={() => onZoom(0.1)}
          title="Zoom in"
          className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-white/5 hover:text-ink"
        >
          <Icon name="zoom_in" size={20} />
        </button>
      </div>
    </div>
  )
}
