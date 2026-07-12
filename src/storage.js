// Workspace persistence — multi-workspace list lives in JSON in localStorage,
// so nothing is lost on reload. Same shape is used for export / import.
const LEGACY_KEY = 'mindweaver.workspace.v1'
const LIST_KEY = 'mindweaver.workspaces.v2'
const ACTIVE_KEY = 'mindweaver.active_ws_id.v2'

export const SCHEMA = 1

export const emptyWorkspace = () => ({
  schema: SCHEMA,
  name: 'Untitled Workspace',
  accent: '99 102 241',
  zoom: 1,
  nodes: [],
  strokes: [],
  connections: [],
})

export const loadWorkspaceList = () => {
  try {
    const rawList = localStorage.getItem(LIST_KEY)
    if (rawList) {
      const parsed = JSON.parse(rawList)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalize)
      }
    }
    // Check for legacy migration
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const parsedLegacy = normalize(JSON.parse(legacy))
      parsedLegacy.id = Date.now()
      if (!parsedLegacy.name || parsedLegacy.name === 'My workspace') {
        parsedLegacy.name = 'Untitled Workspace'
      }
      const list = [parsedLegacy]
      saveWorkspaceList(list)
      // Clear legacy so we don't migrate again
      try {
        localStorage.removeItem(LEGACY_KEY)
      } catch {}
      return list
    }
  } catch (e) {
    console.error('Error loading workspaces:', e)
  }
  return []
}

export const saveWorkspaceList = (list) => {
  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(list))
  } catch (e) {
    console.error('Error saving workspaces:', e)
  }
}

export const loadActiveWorkspaceId = () => {
  try {
    const id = localStorage.getItem(ACTIVE_KEY)
    return id ? parseInt(id) : null
  } catch {
    return null
  }
}

export const saveActiveWorkspaceId = (id) => {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_KEY, String(id))
    } else {
      localStorage.removeItem(ACTIVE_KEY)
    }
  } catch {}
}

export const generateNextWorkspaceName = (list) => {
  const existingNames = new Set(list.map((w) => w.name))
  if (!existingNames.has('Untitled Workspace')) {
    return 'Untitled Workspace'
  }
  let index = 1
  while (true) {
    const candidate = `Untitled Workspace ${index}`
    if (!existingNames.has(candidate)) {
      return candidate
    }
    index++
  }
}

const clampZoom = (z) =>
  typeof z === 'number' && z >= 0.5 && z <= 1.6 ? +z.toFixed(2) : 1

const isNode = (n) =>
  n &&
  typeof n === 'object' &&
  typeof n.id === 'number' &&
  typeof n.type === 'string' &&
  n.pos &&
  typeof n.pos.x === 'number' &&
  typeof n.pos.y === 'number'

const isConnection = (c) =>
  c &&
  typeof c === 'object' &&
  typeof c.from === 'number' &&
  typeof c.to === 'number'

const normalizeNode = (n) => {
  const data = n.data && typeof n.data === 'object' ? n.data : {}
  let safeData = { ...data }
  if (n.type === 'table' && !Array.isArray(safeData.rows)) {
    safeData.rows = [
      ['Column 1', 'Column 2'],
      ['', ''],
    ]
  }
  if (n.type === 'map') {
    if (typeof safeData.root !== 'string') safeData.root = 'Central idea'
    if (!Array.isArray(safeData.kids)) safeData.kids = []
  }
  if (n.type === 'slides') {
    if (!Array.isArray(safeData.slides)) {
      safeData.slides = [{ title: 'Title slide', body: 'Subtitle' }]
    }
    if (typeof safeData.i !== 'number') safeData.i = 0
  }
  if (n.type === 'code') {
    if (typeof safeData.code !== 'string') safeData.code = ''
    if (typeof safeData.lang !== 'string') safeData.lang = 'JS'
  }
  return { ...n, data: safeData }
}

// Coerce anything (old save, imported file) into a valid workspace so the app
// never crashes on missing fields.
export const normalize = (raw) => {
  const base = emptyWorkspace()
  if (!raw || typeof raw !== 'object') return base
  return {
    schema: SCHEMA,
    id: typeof raw.id === 'number' ? raw.id : Date.now() + Math.floor(Math.random() * 1000),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : base.name,
    accent: typeof raw.accent === 'string' ? raw.accent : base.accent,
    zoom: clampZoom(raw.zoom),
    nodes: Array.isArray(raw.nodes) ? raw.nodes.filter(isNode).map(normalizeNode) : [],
    strokes: Array.isArray(raw.strokes) ? raw.strokes.filter(Array.isArray) : [],
    connections: Array.isArray(raw.connections) ? raw.connections.filter(isConnection) : [],
  }
}
