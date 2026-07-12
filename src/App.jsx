import { useEffect, useRef, useState } from 'react'
import Nav from './components/Nav.jsx'
import EmptyState from './components/EmptyState.jsx'
import ModeTabs from './components/ModeTabs.jsx'
import Dock from './components/Dock.jsx'
import DrawLayer from './components/DrawLayer.jsx'
import Node from './components/nodes/Node.jsx'
import ConnectionsLayer from './components/ConnectionsLayer.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import DashboardScreen from './components/DashboardScreen.jsx'
import { defaultData } from './nodeTypes.js'
import {
  loadWorkspaceList,
  saveWorkspaceList,
  loadActiveWorkspaceId,
  saveActiveWorkspaceId,
  emptyWorkspace,
  normalize,
  generateNextWorkspaceName,
} from './storage.js'
import { supabase, toAppUser } from './lib/supabase.js'
import {
  fetchCloudWorkspaces,
  upsertCloudWorkspaces,
  deleteCloudWorkspace,
} from './lib/cloudStore.js'

export default function App() {
  // Authentication State. With Supabase configured the session is restored by
  // the auth listener below; otherwise fall back to the local mock session.
  const [user, setUser] = useState(() => {
    if (supabase) return null
    try {
      const raw = localStorage.getItem('mindweaver.user')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  // Multi-Workspace State
  const [workspaces, setWorkspaces] = useState(() => {
    const list = loadWorkspaceList()
    return list.length > 0 ? list : [{ ...emptyWorkspace(), id: Date.now() }]
  })
  const [activeId, setActiveId] = useState(() => loadActiveWorkspaceId())

  // Editor states
  const [activeType, setActiveType] = useState('doc')
  const [drawing, setDrawing] = useState(false)
  const [connectMode, setConnectMode] = useState(false)
  const [connStart, setConnStart] = useState(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [rev, setRev] = useState(0) // bump to remount the canvas after import / clear / seed
  const canvasRef = useRef(null)

  // Pan states
  const [spacePressed, setSpacePressed] = useState(false)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [panning, setPanning] = useState(false)
  const panStart = useRef({ x: 0, y: 0 })
  const panOffsetStart = useRef({ x: 0, y: 0 })

  // Find currently active workspace
  const activeWs = workspaces.find((w) => w.id === activeId) || workspaces[0] || emptyWorkspace()
  const { nodes = [], strokes = [], connections = [], zoom = 1 } = activeWs

  // Persist User Session (local mock mode only — Supabase manages its own)
  useEffect(() => {
    if (supabase) return
    if (user) {
      localStorage.setItem('mindweaver.user', JSON.stringify(user))
    } else {
      localStorage.removeItem('mindweaver.user')
    }
  }, [user])

  // Supabase auth: restore the session on load and follow sign-in / sign-out
  // events (including the redirect back from Google OAuth).
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) setUser(toAppUser(session.user))
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? toAppUser(session.user) : null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Cloud persistence: once signed in, load the account's workspaces from
  // Postgres. A first sign-in with an empty account is seeded from local data
  // so nothing already on the canvas is lost.
  const [cloudReady, setCloudReady] = useState(false)
  const skipNextPush = useRef(false)
  useEffect(() => {
    if (!supabase || !user?.id) {
      setCloudReady(false)
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const cloud = await fetchCloudWorkspaces(user.id)
        if (cancelled) return
        if (cloud.length > 0) {
          skipNextPush.current = true
          setWorkspaces(cloud)
          setActiveId(null) // land on the dashboard; local ids may not exist in this account
        } else {
          await upsertCloudWorkspaces(user.id, loadWorkspaceList())
        }
        if (!cancelled) setCloudReady(true)
      } catch (e) {
        console.error('Loading cloud workspaces failed:', e)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  // Push edits to Postgres, debounced so rapid changes (drags, typing) batch
  // into one upsert. localStorage still saves instantly as the offline cache.
  useEffect(() => {
    if (!supabase || !user?.id || !cloudReady) return
    if (skipNextPush.current) {
      skipNextPush.current = false
      return
    }
    const t = setTimeout(() => {
      upsertCloudWorkspaces(user.id, workspaces).catch((e) =>
        console.error('Cloud sync failed:', e)
      )
    }, 800)
    return () => clearTimeout(t)
  }, [workspaces, user?.id, cloudReady])

  // Persist Workspaces List
  useEffect(() => {
    saveWorkspaceList(workspaces)
  }, [workspaces])

  // Persist Active Workspace ID
  useEffect(() => {
    saveActiveWorkspaceId(activeId)
  }, [activeId])

  // Keep the live accent CSS var in sync with the active theme.
  useEffect(() => {
    if (activeWs && activeWs.accent) {
      document.documentElement.style.setProperty('--accent', activeWs.accent)
    }
  }, [activeWs.accent])

  // Auto-clear node sequence highlights after 2 seconds
  useEffect(() => {
    const hasHighlight = nodes.some((n) => n.highlighted)
    if (hasHighlight) {
      const t = setTimeout(() => {
        setWorkspaces((list) =>
          list.map((w) => {
            if (w.id !== activeId) return w
            return {
              ...w,
              nodes: w.nodes.map((n) => (n.highlighted ? { ...n, highlighted: false } : n)),
            }
          })
        )
      }, 2000)
      return () => clearTimeout(t)
    }
  }, [nodes, activeId])

  // Cancel connection mode on Escape key & listen to Space for panning
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        const active = document.activeElement
        if (
          active &&
          (active.tagName === 'INPUT' ||
            active.tagName === 'TEXTAREA' ||
            active.isContentEditable)
        ) {
          return
        }
        e.preventDefault()
        setSpacePressed(true)
      }
      if (e.key === 'Escape') {
        setConnStart(null)
        setConnectMode(false)
      }
    }
    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        setSpacePressed(false)
      }
    }
    const handleBlur = () => {
      setSpacePressed(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleBlur)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleBlur)
    }
  }, [])

  // Handle wheel zoom when space is pressed (bulletproof non-passive listener)
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    const handleWheel = (e) => {
      if (spacePressed) {
        e.preventDefault()
        const d = e.deltaY < 0 ? 0.05 : -0.05
        zoomBy(d)
      }
    }
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', handleWheel)
    }
  }, [spacePressed])

  // Workspace List Operations
  const createWorkspace = () => {
    const newWs = {
      ...emptyWorkspace(),
      id: Date.now(),
      name: generateNextWorkspaceName(workspaces),
    }
    setWorkspaces((list) => [...list, newWs])
    setActiveId(newWs.id)
  }

  const deleteWorkspace = (id) => {
    setWorkspaces((list) => list.filter((w) => w.id !== id))
    if (activeId === id) {
      setActiveId(null)
    }
    if (supabase && user?.id) {
      deleteCloudWorkspace(user.id, id).catch((e) => console.error('Cloud delete failed:', e))
    }
  }

  const duplicateWorkspace = (id) => {
    const wsToCopy = workspaces.find((w) => w.id === id)
    if (!wsToCopy) return
    const duplicate = {
      ...wsToCopy,
      id: Date.now() + Math.floor(Math.random() * 100),
      name: `${wsToCopy.name} (Copy)`,
    }
    setWorkspaces((list) => [...list, duplicate])
    setActiveId(duplicate.id)
  }

  const renameWorkspace = (newName) => {
    setWorkspaces((list) =>
      list.map((w) => (w.id === activeId ? { ...w, name: newName } : w))
    )
  }

  const signOut = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut()
      } catch (e) {
        console.error('Sign out failed:', e)
      }
    }
    setUser(null)
    setActiveId(null)
  }

  // Active Workspace Element Editors
  const addNode = (type, pos) => {
    setActiveType(type)
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        const id = w.nodes.reduce((m, n) => Math.max(m, n.id), 0) + 1
        const z = w.nodes.reduce((m, n) => Math.max(m, n.z), 100) + 1
        const p = pos || { x: 460 + ((id * 28) % 220), y: 210 + ((id * 24) % 180) }
        return { ...w, nodes: [...w.nodes, { id, type, pos: p, z, data: defaultData(type) }] }
      })
    )
  }

  const removeNode = (id) =>
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        return {
          ...w,
          nodes: w.nodes.filter((n) => n.id !== id),
          connections: (w.connections || []).filter((c) => c.from !== id && c.to !== id),
        }
      })
    )

  const moveNode = (id, pos) =>
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        return { ...w, nodes: w.nodes.map((n) => (n.id === id ? { ...n, pos } : n)) }
      })
    )

  const focusNode = (id) =>
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        const z = w.nodes.reduce((m, n) => Math.max(m, n.z), 100) + 1
        return { ...w, nodes: w.nodes.map((n) => (n.id === id ? { ...n, z } : n)) }
      })
    )

  const changeNodeData = (id, patch) =>
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        return {
          ...w,
          nodes: w.nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)),
        }
      })
    )

  const zoomBy = (d) =>
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        return {
          ...w,
          zoom: d === 0 ? 1 : Math.min(1.6, Math.max(0.5, +(w.zoom + d).toFixed(2))),
        }
      })
    )

  const setAccent = (rgb) =>
    setWorkspaces((list) =>
      list.map((w) => (w.id === activeId ? { ...w, accent: rgb } : w))
    )

  const commitStroke = (pts) =>
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        return { ...w, strokes: [...w.strokes, pts] }
      })
    )

  const eraseStrokes = () =>
    setWorkspaces((list) =>
      list.map((w) => (w.id === activeId ? { ...w, strokes: [] } : w))
    )

  const addConnection = (from, to) => {
    if (from === to) return
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        const exists = (w.connections || []).some(
          (c) => (c.from === from && c.to === to) || (c.from === to && c.to === from)
        )
        if (exists) return w
        return { ...w, connections: [...(w.connections || []), { from, to }] }
      })
    )
  }

  const removeConnection = (from, to) => {
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        return {
          ...w,
          connections: (w.connections || []).filter(
            (c) => !((c.from === from && c.to === to) || (c.from === to && c.to === from))
          ),
        }
      })
    )
  }

  const handleNodeClick = (id) => {
    if (!connStart) {
      setConnStart(id)
    } else {
      addConnection(connStart, id)
      setConnStart(null)
    }
  }

  const toggleConnect = () => {
    setConnectMode((c) => {
      const next = !c
      if (next) setDrawing(false)
      setConnStart(null)
      return next
    })
  }

  const toggleDrawing = () => {
    setDrawing((d) => {
      const next = !d
      if (next) setConnectMode(false)
      return next
    })
  }

  const toggleNodeDone = (id) => {
    setWorkspaces((list) =>
      list.map((w) => {
        if (w.id !== activeId) return w
        const node = w.nodes.find((n) => n.id === id)
        if (!node) return w
        const nextDone = !node.done

        let nextNodes = w.nodes.map((n) => (n.id === id ? { ...n, done: nextDone } : n))

        if (nextDone) {
          const outgoing = (w.connections || []).filter((c) => c.from === id)
          const targetIds = outgoing.map((c) => c.to)

          if (targetIds.length > 0) {
            const maxZ = nextNodes.reduce((max, n) => Math.max(max, n.z), 100) + 1
            nextNodes = nextNodes.map((n) => {
              if (targetIds.includes(n.id)) {
                let updated = { ...n, z: maxZ, highlighted: true }
                const timerSecs =
                  n.data?.durationSec ?? (n.data?.duration ? n.data.duration * 60 : 0)
                // Only auto-start timers that have a time set — an unset timer
                // would instantly "complete" and cascade further down the chain.
                if (n.type === 'timer' && timerSecs > 0) {
                  updated.data = { ...n.data, running: true }
                }
                return updated
              }
              return n
            })
          }
        }
        return { ...w, nodes: nextNodes }
      })
    )
  }

  const clearCanvas = () => {
    if (!nodes.length && !strokes.length && !connections.length) return
    if (!window.confirm('Clear the whole canvas? This cannot be undone.')) return
    setWorkspaces((list) =>
      list.map((w) =>
        w.id === activeId ? { ...emptyWorkspace(), id: w.id, name: w.name, accent: w.accent } : w
      )
    )
    setRev((r) => r + 1)
  }

  const seedStarter = () => {
    setWorkspaces((list) =>
      list.map((w) =>
        w.id === activeId
          ? {
              ...w,
              nodes: [
                { id: 1, type: 'doc', pos: { x: 130, y: 170 }, z: 101, data: defaultData('doc') },
                { id: 2, type: 'board', pos: { x: 470, y: 140 }, z: 102, data: defaultData('board') },
                {
                  id: 3,
                  type: 'note',
                  pos: { x: 470, y: 430 },
                  z: 103,
                  data: { text: 'Double-click anywhere to drop a node. Everything auto-saves.', tone: 0 },
                },
                { id: 4, type: 'map', pos: { x: 840, y: 180 }, z: 104, data: defaultData('map') },
                { id: 5, type: 'timer', pos: { x: 140, y: 470 }, z: 105, data: {} },
              ],
              strokes: [],
              connections: [],
              zoom: 1,
            }
          : w
      )
    )
    setRev((r) => r + 1)
  }

  const exportWorkspace = () => {
    const blob = new Blob([JSON.stringify(activeWs, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(activeWs.name || 'workspace').replace(/[^\w.-]+/g, '-').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importWorkspace = async (file) => {
    try {
      const parsed = normalize(JSON.parse(await file.text()))
      parsed.id = Date.now()
      parsed.name = `${parsed.name} (Imported)`
      setWorkspaces((list) => [...list, parsed])
      setActiveId(parsed.id)
    } catch {
      window.alert('That file could not be read as a workspace.')
    }
  }

  const onCanvasDblClick = (e) => {
    if (drawing || connectMode || e.target !== e.currentTarget) return
    const r = canvasRef.current.getBoundingClientRect()
    addNode(activeType, {
      x: (e.clientX - r.left) / zoom - 120,
      y: (e.clientY - r.top) / zoom - 30,
    })
  }

  const onCanvasPointerDown = (e) => {
    if (spacePressed && e.button === 0) {
      e.currentTarget.setPointerCapture(e.pointerId)
      setPanning(true)
      panStart.current = { x: e.clientX, y: e.clientY }
      panOffsetStart.current = { ...pan }
    }
  }

  const onCanvasPointerUp = (e) => {
    if (panning) {
      setPanning(false)
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {}
    }
  }

  const onCanvasClick = (e) => {
    if (panning) return
    if (connectMode && connStart && e.target === e.currentTarget) {
      setConnStart(null)
    }
  }

  const onCanvasPointerMove = (e) => {
    if (panning) {
      const dx = e.clientX - panStart.current.x
      const dy = e.clientY - panStart.current.y
      setPan({
        x: panOffsetStart.current.x + dx,
        y: panOffsetStart.current.y + dy,
      })
      return
    }

    if (connectMode && connStart) {
      const r = canvasRef.current.getBoundingClientRect()
      setMousePos({
        x: (e.clientX - r.left) / zoom,
        y: (e.clientY - r.top) / zoom,
      })
    }
  }

  // --- Conditional Render Views ---

  // 1. Login & Register view
  if (!user) {
    return <LoginScreen onLogin={setUser} />
  }

  // 2. Workspaces selection dashboard view
  if (activeId === null) {
    return (
      <DashboardScreen
        workspaces={workspaces}
        user={user}
        onSelect={setActiveId}
        onCreate={createWorkspace}
        onDelete={deleteWorkspace}
        onSignOut={signOut}
      />
    )
  }

  // 3. Canvas workspace view
  return (
    <div className="canvas-grid relative h-full w-full overflow-hidden">
      {/* Navigation header */}
      <Nav
        name={activeWs.name}
        onRename={renameWorkspace}
        accent={activeWs.accent}
        onAccent={setAccent}
        onExport={exportWorkspace}
        onImportFile={importWorkspace}
        onClear={clearCanvas}
        workspaces={workspaces}
        activeId={activeId}
        onSelectWorkspace={setActiveId}
        onDuplicateWorkspace={duplicateWorkspace}
        onCreateWorkspace={createWorkspace}
        onGoToDashboard={() => setActiveId(null)}
      />

      <div className="absolute left-1/2 top-24 z-[650] -translate-x-1/2">
        <ModeTabs active={activeType} onSelect={setActiveType} onAdd={addNode} />
      </div>

      <Dock
        activeType={activeType}
        onAdd={addNode}
        onPickType={setActiveType}
        drawing={drawing}
        onToggleDraw={toggleDrawing}
        onErase={eraseStrokes}
        zoom={zoom}
        onZoom={zoomBy}
        connectMode={connectMode}
        onToggleConnect={toggleConnect}
      />

      {/* Empty-state prompt */}
      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 z-[300] grid place-items-center">
          <EmptyState onAdd={addNode} onSeed={seedStarter} />
        </div>
      )}

      {connectMode && (
        <div className="absolute bottom-6 right-6 z-[650] flex items-center gap-3 rounded-xl border border-border bg-surface/90 px-4 py-3 shadow-widget backdrop-blur animate-fadein min-w-[280px] max-w-[345px]">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">Connection Mode</span>
            <span className="text-xs font-semibold text-ink/90 mt-0.5 leading-relaxed">
              {connStart ? (
                <span>Click target node to connect, or click empty space to cancel</span>
              ) : (
                <span>Click any node to start connecting</span>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Zoomable / draggable canvas layer */}
      <div
        key={rev}
        ref={canvasRef}
        onDoubleClick={onCanvasDblClick}
        onClick={onCanvasClick}
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerUp}
        onPointerCancel={onCanvasPointerUp}
        className="absolute inset-0 z-0"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: panning ? 'none' : 'transform 0.15s ease',
          cursor: spacePressed ? (panning ? 'grabbing' : 'grab') : 'default',
        }}
      >
        <ConnectionsLayer
          nodes={nodes}
          connections={connections}
          connStart={connStart}
          mousePos={mousePos}
          onRemoveConnection={removeConnection}
          zoom={zoom}
        />

        {nodes.map((n) => (
          <Node
            key={n.id}
            node={n}
            zoom={zoom}
            onFocus={focusNode}
            onMove={moveNode}
            onRemove={removeNode}
            onChangeData={changeNodeData}
            connectMode={connectMode}
            onNodeClick={handleNodeClick}
            isSource={connStart === n.id}
            onDone={toggleNodeDone}
            dragDisabled={connectMode || spacePressed}
          />
        ))}

        <DrawLayer drawing={drawing} strokes={strokes} zoom={zoom} onCommit={commitStroke} />
      </div>
    </div>
  )
}
