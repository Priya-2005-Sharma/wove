import { describe, expect, it } from 'vitest'
import { historyReducer } from './useHistory.js'

// Runs steps such as 'b' (a change to b), 'undo' and 'redo', starting from a.
function run(...steps) {
  return steps.reduce(
    (state, step) =>
      historyReducer(
        state,
        step === 'undo' || step === 'redo'
          ? { type: step }
          : { type: 'change', value: step },
      ),
    historyReducer({}, { type: 'start', value: 'a' }),
  )
}

describe('historyReducer', () => {
  it('goes back and forward', () => {
    expect(run('b', 'c', 'undo').present).toBe('b')
    expect(run('b', 'c', 'undo', 'undo').present).toBe('a')
    expect(run('b', 'c', 'undo', 'undo', 'redo').present).toBe('b')
    expect(run('b', 'c', 'undo', 'undo', 'redo', 'redo').present).toBe('c')
  })

  it('stays put when there is nothing to undo or redo', () => {
    expect(run('undo').present).toBe('a')
    expect(run('b', 'redo').present).toBe('b')
  })

  it('forgets undone versions after a new change', () => {
    expect(run('b', 'undo', 'c')).toEqual({
      past: ['a'],
      present: 'c',
      future: [],
    })
  })

  it('keeps the last 40 steps', () => {
    const steps = Array.from({ length: 50 }, (_, index) => `step ${index}`)
    expect(run(...steps).past).toHaveLength(40)
  })
})
