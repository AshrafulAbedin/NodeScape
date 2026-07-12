import Icon from './Icon.jsx'
import SignatureMark from './SignatureMark.jsx'

// Shown when the canvas has no nodes. Calm, tool-appropriate — no marketing.
const QUICK = [
  { type: 'doc', label: 'Doc', icon: 'description' },
  { type: 'note', label: 'Note', icon: 'sticky_note_2' },
  { type: 'board', label: 'Board', icon: 'view_kanban' },
]

export default function EmptyState({ onAdd, onSeed }) {
  return (
    <div className="pointer-events-auto max-w-md px-6 text-center">
      <div className="mx-auto mb-5 grid h-20 w-20 place-items-center overflow-hidden rounded-2xl">
        <SignatureMark size={80} />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">Your canvas is empty</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm font-medium text-muted">
        Double-click anywhere to drop a node, or start with one of these. Everything you add
        auto-saves to this browser.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {QUICK.map((q) => (
          <button
            key={q.type}
            onClick={() => onAdd(q.type)}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-surface/70 px-4 py-2.5 text-sm font-bold text-ink backdrop-blur transition hover:bg-white/5"
          >
            <Icon name={q.icon} size={18} className="text-accent2" /> {q.label}
          </button>
        ))}
        <button
          onClick={onSeed}
          className="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white shadow-glow transition hover:brightness-110"
        >
          <Icon name="auto_awesome" size={18} /> Load starter
        </button>
      </div>
    </div>
  )
}
