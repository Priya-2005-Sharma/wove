import { useReducer } from 'react'

const MAX_STEPS = 40

/*
  Remembers earlier versions of a value, for undo and redo.
    past: older versions, present: the current one, future: undone versions
  A new change clears the future, because there is nothing to redo any more.
*/
export function historyReducer({ past, present, future }, action) {
  switch (action.type) {
    case 'start':
      return { past: [], present: action.value, future: [] }
    case 'change':
      return {
        past: [...past, present].slice(-MAX_STEPS),
        present: action.value,
        future: [],
      }
    case 'undo':
      if (past.length === 0) break
      return {
        past: past.slice(0, -1),
        present: past.at(-1),
        future: [present, ...future],
      }
    case 'redo':
      if (future.length === 0) break
      return {
        past: [...past, present],
        present: future[0],
        future: future.slice(1),
      }
  }
  return { past, present, future }
}

export function useHistory() {
  const [history, dispatch] = useReducer(historyReducer, {
    past: [],
    present: null,
    future: [],
  })
  return [history, dispatch]
}
