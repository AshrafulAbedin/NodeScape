import Icon from './Icon.jsx'

const TABS = [
  { id: 'map', label: 'Map', icon: 'account_tree' },
  { id: 'doc', label: 'Doc', icon: 'description' },
  { id: 'table', label: 'Table', icon: 'table' },
  { id: 'board', label: 'Board', icon: 'view_kanban' },
  { id: 'slides', label: 'Slides', icon: 'slideshow' },
]

// Controlled: selecting a tab sets the active node type; clicking it again adds one.
export default function ModeTabs({ active, onSelect, onAdd }) {
  return (
    <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-border bg-surface/85 p-1.5 shadow-widget backdrop-blur">
      {TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => (active === t.id ? onAdd(t.id) : onSelect(t.id))}
          title={active === t.id ? `Add ${t.label} node` : `Switch to ${t.label}`}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold transition ${
            active === t.id
              ? 'bg-accent text-white shadow-glow'
              : 'text-muted hover:bg-white/5 hover:text-ink'
          }`}
        >
          <Icon name={t.icon} size={18} fill={active === t.id} />
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  )
}
