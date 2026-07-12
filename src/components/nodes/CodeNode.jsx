const LANGS = ['JS', 'PY', 'CSS']

export default function CodeNode({ data = {}, onChange }) {
  return (
    <div className="w-72" data-nodrag>
      <div className="flex items-center gap-1.5 border-b border-border px-2.5 py-1.5">
        <input
          value={data.title || ''}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Untitled script"
          className="bg-transparent text-xs font-bold text-ink outline-none w-28 placeholder-muted/50 focus:bg-white/5 rounded px-1"
        />
        <span className="h-3 w-px bg-border" />
        {LANGS.map((l) => (
          <button
            key={l}
            onClick={() => onChange({ lang: l })}
            className={`rounded px-1.5 py-0.5 text-[9px] font-bold transition ${
              data.lang === l ? 'bg-accent text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {l}
          </button>
        ))}
        <span className="ml-auto text-[9px] text-muted font-medium">editable</span>
      </div>
      <textarea
        value={data.code || ''}
        onChange={(e) => onChange({ code: e.target.value })}
        spellCheck={false}
        rows={5}
        placeholder="// Write your code snippet here..."
        className="thin-scroll w-full resize-none rounded-b-2xl bg-black/30 p-3 font-mono text-[12px] leading-relaxed text-ink/90 outline-none focus:ring-1 focus:ring-accent"
      />
    </div>
  )
}
