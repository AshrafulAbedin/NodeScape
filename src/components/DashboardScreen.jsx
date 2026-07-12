import Icon from './Icon.jsx'
import Logo from './Logo.jsx'

export default function DashboardScreen({
  workspaces,
  user,
  onSelect,
  onCreate,
  onDelete,
  onSignOut,
}) {
  const handleDelete = (e, ws) => {
    e.stopPropagation()
    if (window.confirm(`Are you sure you want to delete "${ws.name}"?`)) {
      onDelete(ws.id)
    }
  }

  return (
    <div className="canvas-grid fixed inset-0 z-[800] bg-canvas p-6 overflow-y-auto">
      {/* Header Bar */}
      <header className="mx-auto max-w-5xl flex items-center justify-between border-b border-border/60 pb-4 mb-8">
        <div className="flex items-center gap-2.5">
          <Logo size={32} className="shrink-0" />
          <span className="text-lg font-black tracking-tight text-ink">NodeScape Dashboard</span>
        </div>

        {/* User profile dropdown menu */}
        <div className="flex items-center gap-3 bg-surface/50 border border-border/40 rounded-xl px-3 py-1.5 shadow-sm">
          {user.avatar && (
            <img
              src={user.avatar}
              alt=""
              className="h-6.5 w-6.5 rounded-full object-cover border border-border"
            />
          )}
          <div className="flex flex-col text-left min-w-0 max-w-[120px]">
            <span className="text-xs font-bold text-ink truncate leading-tight">{user.name}</span>
            <span className="text-[9px] text-muted truncate">{user.email}</span>
          </div>
          <button
            onClick={onSignOut}
            title="Sign Out"
            className="ml-2 grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-rose-500/10 hover:text-rose-400"
          >
            <Icon name="logout" size={16} />
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="mx-auto max-w-5xl">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted mb-5">
          My Workspaces ({workspaces.length})
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {/* Create New Workspace Card */}
          <button
            onClick={onCreate}
            className="flex flex-col items-center justify-center min-h-[160px] rounded-2xl border border-dashed border-border/80 bg-surface/30 hover:bg-surface/50 transition duration-200 group relative cursor-pointer"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-card border border-border transition group-hover:scale-105 group-hover:shadow-glow">
              <Icon name="add" size={24} className="text-accent" />
            </div>
            <span className="mt-3 text-xs font-bold text-ink/80 group-hover:text-ink">
              Create Workspace
            </span>
          </button>

          {/* Workspace cards */}
          {workspaces.map((ws) => {
            const nodeCount = ws.nodes?.length || 0
            const strokeCount = ws.strokes?.length || 0
            const linkCount = ws.connections?.length || 0

            return (
              <div
                key={ws.id}
                onClick={() => onSelect(ws.id)}
                className="flex flex-col min-h-[160px] rounded-2xl border border-border bg-surface/60 hover:bg-surface/90 hover:border-accent/40 shadow-sm hover:shadow-widget transition duration-200 p-5 cursor-pointer relative group text-left"
              >
                {/* Delete button */}
                <button
                  onClick={(e) => handleDelete(e, ws)}
                  title="Delete Workspace"
                  className="absolute top-4 right-4 z-10 grid h-7 w-7 place-items-center rounded-lg text-muted opacity-0 group-hover:opacity-100 transition hover:bg-rose-500/10 hover:text-rose-400"
                >
                  <Icon name="delete" size={16} />
                </button>

                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="h-2 w-2 rounded-full shadow-glow"
                    style={{ backgroundColor: `rgb(${ws.accent || '99 102 241'})` }}
                  />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    Workspace
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-ink group-hover:text-accent transition truncate pr-6">
                  {ws.name}
                </h3>

                <div className="mt-auto pt-4 border-t border-border/30 flex gap-4 text-[11px] font-semibold text-muted">
                  <span className="flex items-center gap-1">
                    <Icon name="widgets" size={12} className="text-accent2" />
                    {nodeCount} {nodeCount === 1 ? 'node' : 'nodes'}
                  </span>
                  {linkCount > 0 && (
                    <span className="flex items-center gap-1">
                      <Icon name="link" size={12} className="text-accent" />
                      {linkCount} {linkCount === 1 ? 'link' : 'links'}
                    </span>
                  )}
                  {strokeCount > 0 && (
                    <span className="flex items-center gap-1">
                      <Icon name="gesture" size={12} className="text-highlight" />
                      {strokeCount} drawings
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
