import DraggableCard from '../DraggableCard.jsx'
import Icon from '../Icon.jsx'
import { typeMeta } from '../../nodeTypes.js'
import NoteNode from './NoteNode.jsx'
import DocNode from './DocNode.jsx'
import TableNode from './TableNode.jsx'
import BoardNode from './BoardNode.jsx'
import MapNode from './MapNode.jsx'
import SlidesNode from './SlidesNode.jsx'
import CodeNode from './CodeNode.jsx'
import PomodoroWidget from '../widgets/PomodoroWidget.jsx'
import CalculatorWidget from '../widgets/CalculatorWidget.jsx'

const BODIES = {
  note: NoteNode,
  doc: DocNode,
  table: TableNode,
  board: BoardNode,
  map: MapNode,
  slides: SlidesNode,
  code: CodeNode,
  timer: PomodoroWidget,
  calc: CalculatorWidget,
}

export default function Node({ node, zoom, onFocus, onMove, onRemove, onChangeData, connectMode, onNodeClick, isSource, onDone, dragDisabled }) {
  const meta = typeMeta(node.type)
  const Body = BODIES[node.type] || DocNode
  const isNote = node.type === 'note'

  return (
    <DraggableCard
      initial={node.pos}
      z={node.z}
      zoom={zoom}
      bare
      onFocus={() => onFocus(node.id)}
      onMove={(pos) => onMove(node.id, pos)}
      nodeId={node.id}
      className="animate-fadein"
      dragDisabled={dragDisabled}
    >
      <div
        className={`relative overflow-hidden rounded-2xl border bg-card shadow-widget transition-all duration-300 ${
          node.highlighted
            ? 'ring-4 ring-emerald-500 border-transparent shadow-[0_0_25px_rgba(16,185,129,0.7)] animate-pulse'
            : isSource
              ? 'ring-2 ring-accent border-transparent shadow-[0_0_20px_rgb(var(--accent)/0.5)]'
              : 'border-border'
        } ${node.done ? 'opacity-55' : ''}`}
      >
        {/* Connection Mode Overlay */}
        {connectMode && (
          <div
            className={`absolute inset-0 z-50 cursor-crosshair rounded-2xl ${
              isSource
                ? 'bg-accent/10'
                : 'bg-accent/0 hover:bg-accent/10 border-2 border-transparent hover:border-accent/40'
            }`}
            onClick={(e) => {
              e.stopPropagation()
              onNodeClick(node.id)
            }}
          />
        )}

        {/* header doubles as the drag handle */}
        <div
          className="flex items-center gap-2 px-3 py-1.5"
          style={{ background: isNote ? 'rgba(0,0,0,0.15)' : 'transparent' }}
        >
          <Icon name={meta.icon} size={16} className="text-accent2" />
          <span className="text-xs font-bold text-ink">{meta.label}</span>
          <div className="ml-auto flex items-center gap-1.5" data-nodrag>
            <button
              onClick={() => onDone(node.id)}
              className={`grid h-6 w-6 place-items-center rounded-md transition ${
                node.done
                  ? 'text-emerald-400 bg-emerald-500/15'
                  : 'text-muted hover:bg-emerald-500/15 hover:text-emerald-400'
              }`}
              title={node.done ? "Mark active" : "Mark done"}
            >
              <Icon name={node.done ? "check_circle" : "radio_button_unchecked"} size={16} fill={node.done} />
            </button>
            <button
              onClick={() => onRemove(node.id)}
              className="grid h-6 w-6 place-items-center rounded-md text-muted transition hover:bg-rose-500/15 hover:text-rose-400"
              title="Delete node"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
        <Body data={node.data || {}} onChange={(patch) => onChangeData(node.id, patch)} onDone={() => onDone(node.id)} />
      </div>
    </DraggableCard>
  )
}
