const TONES = ['#fcd34d', '#7dd3fc', '#c4b5fd', '#6ee7b7', '#fca5a5']

export default function NoteNode({ data, onChange }) {
  const tone = data.tone ?? 0
  return (
    <div className="w-52 rounded-b-2xl p-3" style={{ background: TONES[tone] }}>
      <div className="mb-2 flex gap-1" data-nodrag>
        {TONES.map((c, i) => (
          <button
            key={c}
            onClick={() => onChange({ tone: i })}
            className={`h-4 w-4 rounded-full ring-2 transition ${
              tone === i ? 'ring-black/50' : 'ring-black/10'
            }`}
            style={{ background: c }}
            aria-label={`color ${i + 1}`}
          />
        ))}
      </div>
      <textarea
        data-nodrag
        value={data.text}
        onChange={(e) => onChange({ text: e.target.value })}
        rows={5}
        spellCheck={false}
        className="w-full resize-none bg-transparent text-sm font-semibold leading-snug text-amber-950 outline-none placeholder-black/40"
      />
    </div>
  )
}
