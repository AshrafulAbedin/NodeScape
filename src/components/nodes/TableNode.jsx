import Icon from '../Icon.jsx'

export default function TableNode({ data, onChange }) {
  const rows = data.rows

  const setCell = (r, c, v) =>
    onChange({
      rows: rows.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? v : cell)) : row)),
    })
  const addRow = () => onChange({ rows: [...rows, rows[0].map(() => '')] })
  const addCol = () => onChange({ rows: rows.map((row) => [...row, '']) })

  return (
    <div className="p-3" data-nodrag>
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="border-collapse text-sm">
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className="border border-border p-0">
                    <input
                      value={cell}
                      onChange={(e) => setCell(r, c, e.target.value)}
                      className={`w-28 bg-transparent px-2 py-1.5 outline-none focus:bg-accent/10 ${
                        r === 0 ? 'font-bold text-ink' : 'text-ink/85'
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex gap-1.5">
        <button
          onClick={addRow}
          className="flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-[11px] font-bold text-muted transition hover:text-ink"
        >
          <Icon name="add" size={14} /> Row
        </button>
        <button
          onClick={addCol}
          className="flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-[11px] font-bold text-muted transition hover:text-ink"
        >
          <Icon name="add" size={14} /> Column
        </button>
      </div>
    </div>
  )
}
