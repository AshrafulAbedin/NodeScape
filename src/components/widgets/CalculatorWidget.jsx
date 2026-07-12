import { useState } from 'react'

const KEYS = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
]

const OPS = { '÷': '/', '×': '*', '−': '-', '+': '+' }

export default function CalculatorWidget() {
  const [display, setDisplay] = useState('0')
  const [acc, setAcc] = useState(null)
  const [op, setOp] = useState(null)
  const [fresh, setFresh] = useState(true)

  const compute = (a, b, o) => {
    switch (o) {
      case '/': return b === 0 ? 'Error' : a / b
      case '*': return a * b
      case '-': return a - b
      case '+': return a + b
      default: return b
    }
  }

  const press = (k) => {
    if (k === 'C') {
      setDisplay('0'); setAcc(null); setOp(null); setFresh(true); return
    }
    if (/[0-9]/.test(k)) {
      setDisplay((d) => (fresh || d === '0' ? k : d + k))
      setFresh(false); return
    }
    if (k === '.') {
      setDisplay((d) => (fresh ? '0.' : d.includes('.') ? d : d + '.'))
      setFresh(false); return
    }
    if (k === '±') { setDisplay((d) => String(parseFloat(d) * -1)); return }
    if (k === '%') { setDisplay((d) => String(parseFloat(d) / 100)); return }
    if (OPS[k]) {
      const cur = parseFloat(display)
      if (op && !fresh) {
        const res = compute(acc, cur, op)
        setAcc(res); setDisplay(String(res))
      } else {
        setAcc(cur)
      }
      setOp(OPS[k]); setFresh(true); return
    }
    if (k === '=') {
      if (op == null) return
      const res = compute(acc, parseFloat(display), op)
      setDisplay(String(res)); setAcc(null); setOp(null); setFresh(true)
    }
  }

  const style = (k) => {
    if (k === '=') return 'bg-accent text-white col-span-2'
    if (OPS[k]) return 'bg-accent2/15 text-accent2'
    if (['C', '±', '%'].includes(k)) return 'bg-white/5 text-muted'
    return 'bg-white/[0.03] text-ink hover:bg-white/10'
  }

  return (
    <div className="w-48 p-3" data-nodrag>
      <div className="mb-2 rounded-lg bg-black/30 px-3 py-2 text-right font-mono text-2xl font-semibold text-ink overflow-hidden">
        {display}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {KEYS.flat().map((k, i) => (
          <button
            key={i}
            onClick={() => press(k)}
            className={`h-9 rounded-lg text-sm font-semibold transition active:scale-95 ${style(k)}`}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  )
}
