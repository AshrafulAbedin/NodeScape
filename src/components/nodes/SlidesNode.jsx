import Icon from '../Icon.jsx'

export default function SlidesNode({ data, onChange }) {
  const slides = data.slides
  const i = Math.min(data.i ?? 0, slides.length - 1)
  const s = slides[i]

  const set = (field, v) =>
    onChange({ slides: slides.map((x, idx) => (idx === i ? { ...x, [field]: v } : x)) })
  const add = () =>
    onChange({ slides: [...slides, { title: 'New slide', body: 'Click to edit…' }], i: slides.length })
  const go = (d) => onChange({ i: Math.min(Math.max(i + d, 0), slides.length - 1) })

  return (
    <div className="w-72 p-3" data-nodrag>
      <div className="flex aspect-video flex-col justify-center rounded-lg bg-gradient-to-br from-black/30 to-accent/10 p-4 ring-1 ring-border">
        <input
          value={s.title}
          onChange={(e) => set('title', e.target.value)}
          className="mb-2 bg-transparent text-xl font-extrabold text-ink outline-none"
        />
        <textarea
          value={s.body}
          onChange={(e) => set('body', e.target.value)}
          rows={2}
          className="resize-none bg-transparent text-sm text-muted outline-none"
        />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={() => go(-1)}
            disabled={i === 0}
            className="rounded-md p-1 text-muted disabled:opacity-30 hover:text-ink"
          >
            <Icon name="chevron_left" size={18} />
          </button>
          <span className="text-[11px] font-bold text-muted">
            {i + 1} / {slides.length}
          </span>
          <button
            onClick={() => go(1)}
            disabled={i === slides.length - 1}
            className="rounded-md p-1 text-muted disabled:opacity-30 hover:text-ink"
          >
            <Icon name="chevron_right" size={18} />
          </button>
        </div>
        <button
          onClick={add}
          className="flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-[11px] font-bold text-muted transition hover:text-ink"
        >
          <Icon name="add" size={14} /> Slide
        </button>
      </div>
    </div>
  )
}
