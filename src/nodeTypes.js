// Central registry of canvas node types. Order drives the "apps" picker menu.
export const NODE_TYPES = [
  { id: 'note', label: 'Note', icon: 'sticky_note_2' },
  { id: 'doc', label: 'Doc', icon: 'description' },
  { id: 'table', label: 'Table', icon: 'table' },
  { id: 'board', label: 'Board', icon: 'view_kanban' },
  { id: 'map', label: 'Mind Map', icon: 'account_tree' },
  { id: 'slides', label: 'Slides', icon: 'slideshow' },
  { id: 'code', label: 'Code', icon: 'terminal' },
  { id: 'timer', label: 'Timer', icon: 'timer' },
  { id: 'calc', label: 'Calc', icon: 'calculate' },
]

export const typeMeta = (id) => NODE_TYPES.find((t) => t.id === id) || NODE_TYPES[0]

// The editable content a fresh node starts with. `timer` / `calc` carry no
// persisted content — they manage their own ephemeral runtime state.
export const defaultData = (type) => {
  switch (type) {
    case 'note':
      return { text: 'New note — type here…', tone: 0 }
    case 'doc':
      return {
        title: 'Untitled doc',
        body: 'Start writing your thoughts…\n\n- weave ideas together\n- link them on the canvas',
      }
    case 'table':
      return {
        rows: [
          ['Task', 'Owner', 'Status'],
          ['Design canvas', 'Me', 'Doing'],
          ['Ship it', 'Me', 'To do'],
        ],
      }
    case 'board':
      return {
        cards: [
          { id: 1, col: 0, text: 'Outline the plan' },
          { id: 2, col: 1, text: 'Wireframe canvas' },
          { id: 3, col: 2, text: 'Pick a theme' },
        ],
      }
    case 'map':
      return {
        root: 'Central idea',
        kids: [
          { id: 1, text: 'Branch A' },
          { id: 2, text: 'Branch B' },
        ],
      }
    case 'slides':
      return {
        i: 0,
        slides: [
          { title: 'Title slide', body: 'Your subtitle here' },
          { title: 'The problem', body: 'Notes, tasks and ideas live in silos' },
        ],
      }
    case 'code':
      return {
        lang: 'JS',
        code: "const brain = weave(notes, tasks)\nbrain.connect('idea', 'canvas')",
      }
    default:
      return {}
  }
}
