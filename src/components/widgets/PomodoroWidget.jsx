import { useEffect, useRef, useState } from 'react'
import Icon from '../Icon.jsx'

const BREAK_SECS = 5 * 60

const pad = (n) => String(n).padStart(2, '0')
const fmt = (s) =>
  `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`

// One HH / MM / SS column of the edit panel: chevron up, 2-digit value
// (directly typable), chevron down. Values wrap around like the Windows
// clock app (59 -> 00 -> 01 ... going up).
function SpinnerColumn({ value, max, onChange }) {
  const wrap = (v) => ((v % (max + 1)) + max + 1) % (max + 1)
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={() => onChange(wrap(value + 1))}
        className="grid h-6 w-11 place-items-center rounded-md text-muted transition hover:bg-white/5 hover:text-ink"
      >
        <Icon name="keyboard_arrow_up" size={20} />
      </button>
      <input
        value={pad(value)}
        inputMode="numeric"
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(-2)
          onChange(Math.min(max, parseInt(digits || '0', 10)))
        }}
        className="w-11 rounded-md border border-border/40 bg-black/40 py-1.5 text-center font-mono text-2xl font-bold tabular-nums text-ink outline-none focus:border-accent"
      />
      <button
        onClick={() => onChange(wrap(value - 1))}
        className="grid h-6 w-11 place-items-center rounded-md text-muted transition hover:bg-white/5 hover:text-ink"
      >
        <Icon name="keyboard_arrow_down" size={20} />
      </button>
    </div>
  )
}

export default function PomodoroWidget({ data = {}, onChange, onDone }) {
  const [mode, setMode] = useState('focus')
  // Seconds-based duration. No default — the user sets the time when the
  // timer is created. (Older saves stored whole minutes in data.duration.)
  const durationSec = data.durationSec ?? (data.duration ? data.duration * 60 : 0)
  const running = data.running || false
  const [left, setLeft] = useState(durationSec)
  const [rounds, setRounds] = useState(0)
  const tick = useRef(null)

  // Edit panel (Windows "Edit timer" style). A brand-new timer has no
  // duration yet, so it opens straight into the editor.
  const [editing, setEditing] = useState(durationSec === 0)
  const [eh, setEh] = useState(Math.floor(durationSec / 3600))
  const [em, setEm] = useState(Math.floor((durationSec % 3600) / 60))
  const [es, setEs] = useState(durationSec % 60)
  const [eName, setEName] = useState(data.label || '')

  const modeSecs = (m) => (m === 'focus' ? durationSec : BREAK_SECS)

  // Keep remaining time in sync with duration and running state
  useEffect(() => {
    if (!running) setLeft(modeSecs(mode))
  }, [durationSec, running, mode])

  useEffect(() => {
    if (!running) return
    tick.current = setInterval(() => {
      setLeft((s) => Math.max(0, s - 1))
    }, 1000)
    return () => clearInterval(tick.current)
  }, [running])

  // Watch for countdown completion
  useEffect(() => {
    if (running && left === 0) {
      onChange?.({ running: false })
      setRounds((r) => r + 1)
      onDone?.()
    }
  }, [left, running, onChange, onDone])

  const pick = (m) => {
    setMode(m)
    setLeft(modeSecs(m))
    onChange?.({ running: false })
  }

  const reset = () => {
    setLeft(modeSecs(mode))
    onChange?.({ running: false })
  }

  const openEditor = () => {
    setEh(Math.floor(durationSec / 3600))
    setEm(Math.floor((durationSec % 3600) / 60))
    setEs(durationSec % 60)
    setEName(data.label || '')
    setEditing(true)
  }

  const editTotal = eh * 3600 + em * 60 + es

  const saveEditor = () => {
    if (editTotal <= 0) return
    onChange?.({ durationSec: editTotal, label: eName.trim(), running: false })
    setMode('focus')
    setEditing(false)
  }

  // ---- Edit view ----
  if (editing) {
    return (
      <div className="w-52 p-4" data-nodrag>
        <div className="mb-2 text-sm font-extrabold text-ink">
          {durationSec === 0 ? 'Set timer' : 'Edit timer'}
        </div>

        <div className="flex items-center justify-center gap-1">
          <SpinnerColumn value={eh} max={23} onChange={setEh} />
          <span className="font-mono text-2xl font-bold text-muted">:</span>
          <SpinnerColumn value={em} max={59} onChange={setEm} />
          <span className="font-mono text-2xl font-bold text-muted">:</span>
          <SpinnerColumn value={es} max={59} onChange={setEs} />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Icon name="edit_square" size={16} className="text-muted shrink-0" />
          <input
            value={eName}
            onChange={(e) => setEName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveEditor()
            }}
            placeholder="Timer name"
            className="w-full border-b-2 border-border/60 bg-transparent px-1 py-1 text-xs font-semibold text-ink outline-none transition focus:border-accent"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={saveEditor}
            disabled={editTotal === 0}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-accent py-2 text-xs font-bold text-white shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            <Icon name="save" size={14} /> Save
          </button>
          <button
            onClick={() => setEditing(false)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-bold text-muted transition hover:bg-white/5 hover:text-ink"
          >
            <Icon name="close" size={14} /> Cancel
          </button>
        </div>
      </div>
    )
  }

  // ---- Countdown view ----
  const activeSecs = modeSecs(mode)
  const pct = activeSecs === 0 ? 0 : 1 - left / activeSecs

  return (
    <div className="w-52 p-4 text-center">
      <div className="mb-3 flex justify-center gap-1" data-nodrag>
        <button
          onClick={() => pick('focus')}
          className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold tracking-wide transition ${
            mode === 'focus' ? 'bg-accent text-white' : 'text-muted hover:text-ink'
          }`}
        >
          Timer
        </button>
        <button
          onClick={() => pick('short')}
          className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold tracking-wide transition ${
            mode === 'short' ? 'bg-accent text-white' : 'text-muted hover:text-ink'
          }`}
        >
          Break
        </button>
      </div>

      <div className="relative mx-auto grid h-32 w-32 place-items-center">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke="#1f293d" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 44}
            strokeDashoffset={2 * Math.PI * 44 * (1 - pct)}
            style={{ stroke: 'rgb(var(--accent))', transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div data-nodrag>
          {!running && mode === 'focus' ? (
            <button
              onClick={openEditor}
              title="Edit timer"
              className="group rounded-lg px-1.5 py-0.5 transition hover:bg-white/5"
            >
              <span className="font-mono text-2xl font-bold tabular-nums text-ink group-hover:text-accent transition">
                {fmt(left)}
              </span>
              <span className="flex items-center justify-center gap-0.5 text-[9px] font-bold text-muted/70 transition group-hover:text-accent">
                <Icon name="edit" size={10} /> {durationSec === 0 ? 'set timer' : 'edit timer'}
              </span>
            </button>
          ) : (
            <div className="font-mono text-2xl font-bold tabular-nums text-ink">{fmt(left)}</div>
          )}
          <div className="mt-1 text-[9px] font-bold tracking-[0.2em] text-muted uppercase truncate max-w-[100px] mx-auto">
            {mode === 'focus' ? data.label || 'TIMER' : 'BREAK'}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2" data-nodrag>
        <button
          onClick={() => onChange?.({ running: !running })}
          disabled={activeSecs === 0}
          title={activeSecs === 0 ? 'Set a time first' : running ? 'Pause' : 'Start'}
          className="grid h-11 w-11 place-items-center rounded-full bg-accent text-white shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          <Icon name={running ? 'pause' : 'play_arrow'} fill size={24} />
        </button>
        <button
          onClick={reset}
          className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted transition hover:text-ink"
        >
          <Icon name="restart_alt" size={20} />
        </button>
      </div>
      <div className="mt-2 text-[10px] text-muted flex items-center justify-center gap-1">
        <Icon name="local_fire_department" fill size={12} className="text-highlight" /> {rounds} rounds completed
      </div>
    </div>
  )
}
