import { useState } from 'react'
import Icon from '../Icon.jsx'

const COLS = ['To Do', 'Doing', 'Done']
const DOT = ['bg-muted', 'bg-accent2', 'bg-emerald-400']

export default function BoardNode({ data, onChange }) {
  const cards = data.cards
  const [draft, setDraft] = useState('')
  const nextId = () => cards.reduce((m, c) => Math.max(m, c.id), 0) + 1

  const advance = (id) =>
    onChange({ cards: cards.map((c) => (c.id === id ? { ...c, col: (c.col + 1) % 3 } : c)) })
  const remove = (id) => onChange({ cards: cards.filter((c) => c.id !== id) })
  const add = () => {
    const t = draft.trim()
    if (!t) return
    onChange({ cards: [...cards, { id: nextId(), col: 0, text: t }] })
    setDraft('')
  }

  return (
    <div className="w-80 p-3" data-nodrag>
      <div className="mb-2 flex gap-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Add a card, press Enter…"
          className="flex-1 rounded-md bg-black/25 px-2 py-1.5 text-xs text-ink outline-none focus:ring-1 focus:ring-accent"
        />
        <button onClick={add} className="rounded-md bg-accent px-2 text-white">
          <Icon name="add" size={16} />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {COLS.map((col, ci) => (
          <div key={col} className="rounded-lg bg-black/20 p-1.5">
            <div className="mb-1.5 flex items-center gap-1 px-1">
              <span className={`h-2 w-2 rounded-full ${DOT[ci]}`} />
              <span className="text-[10px] font-bold uppercase tracking-wide text-muted">{col}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {cards
                .filter((c) => c.col === ci)
                .map((c) => (
                  <div
                    key={c.id}
                    className="group flex items-start gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11px] font-medium text-ink"
                  >
                    <button
                      onClick={() => advance(c.id)}
                      title="Move forward"
                      className="flex-1 text-left hover:text-accent2"
                    >
                      {c.text}
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      className="opacity-0 transition group-hover:opacity-100"
                      title="Delete card"
                    >
                      <Icon name="close" size={12} className="text-muted hover:text-rose-400" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
