import Icon from '../Icon.jsx'

export default function MapNode({ data, onChange }) {
  const { root, kids } = data
  const nextId = () => kids.reduce((m, k) => Math.max(m, k.id), 0) + 1

  const addKid = () => onChange({ kids: [...kids, { id: nextId(), text: 'New branch' }] })
  const setKid = (id, text) => onChange({ kids: kids.map((n) => (n.id === id ? { ...n, text } : n)) })
  const delKid = (id) => onChange({ kids: kids.filter((n) => n.id !== id) })

  return (
    <div className="w-60 p-3" data-nodrag>
      <div className="mb-3 flex justify-center">
        <input
          value={root}
          onChange={(e) => onChange({ root: e.target.value })}
          className="rounded-full bg-accent px-3 py-1.5 text-center text-sm font-bold text-white outline-none ring-accent focus:ring-2"
          style={{ width: `${Math.max(root.length, 6) + 2}ch` }}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        {kids.map((n) => (
          <div key={n.id} className="group flex items-center gap-1">
            <span className="text-muted">
              <Icon name="subdirectory_arrow_right" size={16} />
            </span>
            <input
              value={n.text}
              onChange={(e) => setKid(n.id, e.target.value)}
              className="flex-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-ink outline-none focus:border-accent"
            />
            <button
              onClick={() => delKid(n.id)}
              className="opacity-0 transition group-hover:opacity-100"
              title="Remove branch"
            >
              <Icon name="close" size={13} className="text-muted hover:text-rose-400" />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={addKid}
        className="mt-2 flex w-full items-center justify-center gap-1 rounded-md bg-white/5 py-1 text-[11px] font-bold text-muted transition hover:text-ink"
      >
        <Icon name="add" size={14} /> Add branch
      </button>
    </div>
  )
}
