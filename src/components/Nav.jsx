import { useRef, useState, useEffect } from 'react'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'

const ACCENTS = [
  { name: 'Indigo', rgb: '99 102 241' },
  { name: 'Cyan', rgb: '34 211 238' },
  { name: 'Violet', rgb: '168 85 247' },
  { name: 'Emerald', rgb: '16 185 129' },
  { name: 'Rose', rgb: '244 63 94' },
  { name: 'Amber', rgb: '245 158 11' },
]

export default function Nav({
  name,
  onRename,
  accent,
  onAccent,
  onExport,
  onImportFile,
  onClear,
  workspaces = [],
  activeId,
  onSelectWorkspace,
  onDuplicateWorkspace,
  onCreateWorkspace,
  onGoToDashboard,
}) {
  const [themes, setThemes] = useState(false)
  const [editing, setEditing] = useState(false)
  const [tempName, setTempName] = useState(name)
  const [hoveringDropdown, setHoveringDropdown] = useState(false)
  const fileRef = useRef(null)
  const clickTimeout = useRef(null)

  // Sync tempName when workspace name changes
  useEffect(() => {
    setTempName(name)
  }, [name])

  const onPick = (e) => {
    const f = e.target.files?.[0]
    if (f) onImportFile(f)
    e.target.value = ''
  }

  const handleTitleClick = (e) => {
    e.stopPropagation()
    if (clickTimeout.current) {
      clearTimeout(clickTimeout.current)
      clickTimeout.current = null
      // Double click: Copy/Duplicate workspace and open instantly
      onDuplicateWorkspace(activeId)
    } else {
      clickTimeout.current = setTimeout(() => {
        clickTimeout.current = null
        // Single click: Edit workspace name
        setEditing(true)
      }, 250)
    }
  }

  const otherWorkspaces = workspaces.filter((ws) => ws.id !== activeId)

  return (
    <nav className="pointer-events-auto absolute left-1/2 top-4 z-[700] flex w-[min(1080px,92vw)] -translate-x-1/2 items-center gap-3 rounded-2xl border border-border bg-surface/85 px-3 py-2.5 shadow-widget backdrop-blur">
      {/* Brand & Workspace Switcher Button */}
      <div
        className="relative flex items-center"
        onMouseEnter={() => setHoveringDropdown(true)}
        onMouseLeave={() => setHoveringDropdown(false)}
      >
        <button
          onClick={handleTitleClick}
          className="flex items-center gap-2.5 rounded-xl border border-border bg-card/60 px-3 py-1.5 transition hover:bg-white/5 active:scale-98 select-none"
          title="Click to rename • Double-click to duplicate"
        >
          <Logo size={24} className="shrink-0" />
          {editing ? (
            <input
              ref={(el) => el && el.focus()}
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onRename(tempName)
                  setEditing(false)
                }
                if (e.key === 'Escape') {
                  setEditing(false)
                }
              }}
              onBlur={() => {
                onRename(tempName)
                setEditing(false)
              }}
              onClick={(e) => e.stopPropagation()}
              className="min-w-0 max-w-[160px] rounded bg-black/40 border border-accent/40 px-1.5 py-0.5 text-sm font-extrabold text-ink outline-none"
            />
          ) : (
            <span className="text-sm font-extrabold tracking-tight text-ink pr-0.5 max-w-[160px] truncate">
              {name}
            </span>
          )}
          <Icon name="arrow_drop_down" size={16} className="text-muted" />
        </button>

        {/* Workspace Dropdown Panel */}
        {hoveringDropdown && (
          <div className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface/95 p-2 shadow-widget backdrop-blur-md animate-fadein z-50">
            <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-muted flex justify-between items-center">
              <span>Switch Workspace</span>
              <button
                onClick={onGoToDashboard}
                className="text-[9px] font-extrabold text-accent hover:underline flex items-center gap-0.5 lowercase tracking-normal"
              >
                <Icon name="dashboard" size={10} /> dashboard
              </button>
            </p>

            <div className="max-h-40 overflow-y-auto thin-scroll space-y-0.5 pr-0.5">
              {otherWorkspaces.length > 0 ? (
                otherWorkspaces.map((ws) => (
                  <button
                    key={ws.id}
                    onClick={() => {
                      onSelectWorkspace(ws.id)
                      setHoveringDropdown(false)
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-left font-semibold text-ink/80 hover:bg-white/5 hover:text-ink transition"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: `rgb(${ws.accent || '99 102 241'})` }}
                    />
                    <span className="truncate flex-1 pr-2">{ws.name}</span>
                  </button>
                ))
              ) : (
                <div className="px-2 py-3 text-center text-[10px] text-muted font-bold uppercase tracking-wide">
                  No other workspaces
                </div>
              )}
            </div>

            <div className="mt-2 pt-2 border-t border-border/40">
              <button
                onClick={() => {
                  onCreateWorkspace()
                  setHoveringDropdown(false)
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent/15 py-1.5 text-[11px] font-bold text-accent transition hover:bg-accent/25"
              >
                <Icon name="add" size={14} /> New Workspace
              </button>
            </div>
          </div>
        )}
      </div>

      <span className="ml-auto flex items-center gap-1">
        {/* Home/Dashboard navigation */}
        <button
          onClick={onGoToDashboard}
          title="Return to workspaces dashboard"
          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink"
        >
          <Icon name="dashboard" size={18} /> <span className="hidden lg:inline">Dashboard</span>
        </button>

        {/* Themes */}
        <div className="relative">
          <button
            onClick={() => setThemes((t) => !t)}
            className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink"
          >
            <Icon name="palette" size={18} /> <span className="hidden md:inline">Theme</span>
          </button>
          {themes && (
            <div className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-border bg-surface/95 p-2 shadow-widget backdrop-blur animate-fadein">
              <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                Accent
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {ACCENTS.map((a) => (
                  <button
                    key={a.name}
                    onClick={() => {
                      onAccent(a.rgb)
                      setThemes(false)
                    }}
                    title={a.name}
                    className={`flex h-9 items-center justify-center rounded-lg transition hover:scale-105 ${
                      accent === a.rgb ? 'ring-2 ring-white/80' : 'ring-1 ring-border'
                    }`}
                    style={{ background: `rgb(${a.rgb})` }}
                  >
                    {accent === a.rgb && <Icon name="check" size={16} className="text-white" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Export / Import */}
        <button
          onClick={onExport}
          title="Export workspace to a file"
          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink"
        >
          <Icon name="download" size={18} /> <span className="hidden md:inline">Export</span>
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          title="Import a workspace file"
          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink"
        >
          <Icon name="upload" size={18} /> <span className="hidden md:inline">Import</span>
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" onChange={onPick} className="hidden" />

        {/* Clear */}
        <button
          onClick={onClear}
          title="Clear the canvas"
          className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-rose-500/15 hover:text-rose-400"
        >
          <Icon name="delete_sweep" size={20} />
        </button>
      </span>
    </nav>
  )
}
