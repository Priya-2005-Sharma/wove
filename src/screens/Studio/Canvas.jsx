import { useState } from 'react'
import IconButton from '../../components/ui/IconButton.jsx'
import { GARMENT_COLORS } from '../../components/wardrobe/garmentColors.js'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import { COLORS } from '../../domain/catalog.js'
import { getPlace } from '../../domain/outfit/buildLook.js'
import { FIGURE_RATIO, layoutLook } from '../../domain/outfit/layoutLook.js'
import styles from './Canvas.module.css'
import CanvasPiece from './CanvasPiece.jsx'

// Ways of seeing the look: as it is, or only its colours, outline or layers.
const lenses = [
  { id: 'photo', label: 'Photo', icon: 'photo' },
  { id: 'color', label: 'Colour', icon: 'palette' },
  { id: 'silhouette', label: 'Silhouette', icon: 'silhouette' },
  { id: 'layers', label: 'Layers', icon: 'layers' },
]
const INK = '#2a1e17'

// The look, laid out in large. Each piece can be moved with the mouse, a finger
// or the arrow keys.
function Canvas({ outfit, place, canUndo, canRedo, actions }) {
  const [lens, setLens] = useState('photo')
  const items = layoutLook(outfit.look, outfit.extras)
  const isTidy = Object.keys(outfit.offsets).length === 0

  // One flat colour per piece, for the lenses that need it.
  function getFlatColor(piece) {
    if (lens === 'color') return GARMENT_COLORS[piece.primaryColor]
    return lens === 'silhouette' ? INK : null
  }

  let lensText = lenses.find(({ id }) => id === lens).label
  if (lens === 'color') {
    const names = items.map(({ piece }) => COLORS[piece.primaryColor].label)
    lensText = [...new Set(names)].join(', ')
  }

  return (
    <Lightbox className={styles.canvas}>
      <div
        className={`${styles.figure} ${lens === 'layers' ? styles.layers : ''}`}
        style={{ '--ratio': FIGURE_RATIO }}
        role="group"
        aria-label="Your look. Drag a piece, or move it with the arrow keys."
      >
        {items.map((item) => {
          const itemPlace = getPlace(item.piece)
          return (
            <CanvasPiece
              key={itemPlace}
              item={item}
              offset={outfit.offsets[itemPlace]}
              flatColor={getFlatColor(item.piece)}
              isSelected={itemPlace === place}
              canMove={lens !== 'layers'}
              onSelect={() => actions.setPlace(itemPlace)}
              onMove={(offset) => actions.move(itemPlace, offset)}
            />
          )
        })}
      </div>

      <div className={styles.lenses} role="group" aria-label="View">
        {lenses.map(({ id, label, icon }) => (
          <IconButton
            key={id}
            icon={icon}
            label={label}
            className={styles.tool}
            aria-pressed={id === lens}
            onClick={() => setLens(id)}
          />
        ))}
      </div>
      <p className={styles.lensText} role="status">
        {lens !== 'photo' && <span>{lensText}</span>}
      </p>

      <div className={styles.tools} role="group" aria-label="Studio tools">
        {/* aria-disabled and not disabled, which would lose keyboard focus */}
        <IconButton
          icon="undo"
          label="Undo"
          className={styles.tool}
          aria-disabled={!canUndo}
          onClick={actions.undo}
        />
        <IconButton
          icon="redo"
          label="Redo"
          className={styles.tool}
          aria-disabled={!canRedo}
          onClick={actions.redo}
        />
        <IconButton
          icon="tidy"
          label="Tidy up"
          className={styles.tool}
          aria-disabled={isTidy}
          onClick={() => !isTidy && actions.tidy()}
        />
        <span className={styles.divider} />
        <IconButton
          icon="clock"
          label="Use something forgotten"
          className={styles.tool}
          onClick={actions.showForgotten}
        />
        <IconButton
          icon="shuffle"
          label="Another look"
          className={styles.tool}
          onClick={actions.showAnother}
        />
      </div>
    </Lightbox>
  )
}

export default Canvas
