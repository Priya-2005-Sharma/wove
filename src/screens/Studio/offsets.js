// How far a piece may be moved from its place, in percent of the figure.
const LIMIT = { x: 40, y: 30 }
const STEP = 2

const steps = {
  ArrowLeft: { x: -STEP, y: 0 },
  ArrowRight: { x: STEP, y: 0 },
  ArrowUp: { x: 0, y: -STEP },
  ArrowDown: { x: 0, y: STEP },
}

function limit(number, max) {
  return Math.max(-max, Math.min(max, number))
}

export function limitOffset({ x, y }) {
  return { x: limit(x, LIMIT.x), y: limit(y, LIMIT.y) }
}

// The offset after pressing an arrow key, or null for any other key.
export function stepOffset(offset, key) {
  const step = steps[key]
  if (!step) return null
  return limitOffset({ x: offset.x + step.x, y: offset.y + step.y })
}
