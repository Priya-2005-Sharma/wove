import { useId, useRef, useState } from 'react'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import styles from './Canvas.module.css'
import { limitOffset, stepOffset } from './offsets.js'

const DRAG_STARTS_AFTER = 7 // pixels, so a shaky click is not a drag
const HOME = { x: 0, y: 0 }

/*
  One piece on the canvas.
  item:      the piece and its place from layoutLook
  offset:    how far it was moved from there, in percent of the figure
  flatColor: paints the whole piece in one colour, or null
*/
function CanvasPiece({
  item,
  offset = HOME,
  flatColor,
  isSelected,
  canMove,
  onSelect,
  onMove,
}) {
  const start = useRef(null)
  // Where the piece is during a drag. The outfit only changes when it is let
  // go, so that one drag is one step for undo.
  const [dragged, setDragged] = useState(null)
  const { x, y } = dragged ?? offset
  const filterId = useId()

  function readDrag(event) {
    const { startX, startY, figure } = start.current
    return limitOffset({
      x: offset.x + ((event.clientX - startX) / figure.width) * 100,
      y: offset.y + ((event.clientY - startY) / figure.height) * 100,
    })
  }

  function handlePointerDown(event) {
    if (!canMove || event.button !== 0) return
    // Keeps the drag going when the pointer leaves the piece.
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = {
      startX: event.clientX,
      startY: event.clientY,
      figure: event.currentTarget.parentElement.getBoundingClientRect(),
    }
  }

  function handlePointerMove(event) {
    if (!start.current) return
    const { startX, startY } = start.current
    const distance =
      Math.abs(event.clientX - startX) + Math.abs(event.clientY - startY)
    if (dragged || distance >= DRAG_STARTS_AFTER) setDragged(readDrag(event))
  }

  function handlePointerUp(event) {
    if (start.current && dragged) onMove(readDrag(event))
    stopDrag()
  }

  function stopDrag() {
    start.current = null
    setDragged(null)
  }

  function handleKeyDown(event) {
    const moved = canMove && stepOffset(offset, event.key)
    if (!moved) return
    event.preventDefault()
    onMove(moved)
  }

  return (
    <button
      type="button"
      className={`${styles.piece} ${dragged ? styles.dragged : ''}`}
      style={{
        '--order': item.order,
        left: `${item.left + x}%`,
        top: `${item.top + y}%`,
        width: `${item.width}%`,
        height: `${item.height}%`,
      }}
      aria-pressed={isSelected}
      aria-label={item.piece.name}
      onClick={onSelect}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={stopDrag}
      onKeyDown={handleKeyDown}
    >
      {flatColor && <FlatFilter id={filterId} color={flatColor} />}
      <span
        className={styles.picture}
        style={flatColor ? { filter: `url(#${filterId})` } : undefined}
      >
        <GarmentImage piece={item.piece} isDecorative />
      </span>
    </button>
  )
}

// Fills whatever is not see-through with one colour. It works for drawings and
// for photos with the background removed.
function FlatFilter({ id, color }) {
  return (
    <svg width="0" height="0" className={styles.filter} aria-hidden="true">
      <filter id={id}>
        {/* Drops the soft shadow, which is mostly see-through */}
        <feComponentTransfer in="SourceAlpha" result="shape">
          <feFuncA type="linear" slope="4" intercept="-3" />
        </feComponentTransfer>
        <feFlood floodColor={color} />
        <feComposite in2="shape" operator="in" />
      </filter>
    </svg>
  )
}

export default CanvasPiece
