import { useRef, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import { GARMENT_COLORS } from '../../components/wardrobe/garmentColors.js'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import { CATEGORIES, COLORS } from '../../domain/catalog.js'
import { guessWarmth } from '../../domain/wardrobe/createPiece.js'
import ChipGroup from './ChipGroup.jsx'
import styles from './PieceForm.module.css'

const KINDS = Object.entries(CATEGORIES).map(([id, { label }]) => ({
  id,
  label,
  icon: id,
}))

const PATTERN_OPTIONS = [
  { id: 'solid', label: 'Plain' },
  { id: 'striped', label: 'Striped' },
  { id: 'checked', label: 'Checked' },
  { id: 'floral', label: 'Floral' },
]

// The ids are the warmth of a piece, from 0 to 3.
const WARMTH_OPTIONS = [
  { id: 0, label: 'Hot days', icon: 'hot' },
  { id: 1, label: 'Mild days', icon: 'warm' },
  { id: 2, label: 'Cool days', icon: 'cool' },
  { id: 3, label: 'Cold days', icon: 'cold' },
]

// What is the piece? Only its kind and its colour have to be answered.
function PieceForm({ headingRef, draft, preview, hasFailed, actions }) {
  const [wasTried, setWasTried] = useState(false)
  const kindRef = useRef(null)
  const colorRef = useRef(null)
  const { category, subcategory, color, pattern, warmth, name } = draft

  function submit(event) {
    event.preventDefault()
    if (category && color) return actions.add()
    // Goes to the first question that still needs an answer.
    setWasTried(true)
    const group = category ? colorRef : kindRef
    group.current.querySelector('button').focus()
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.question}>
        <h2 ref={headingRef} tabIndex={-1}>
          What is it?
        </h2>
        <ChipGroup
          ref={kindRef}
          name="Kind"
          value={category}
          options={KINDS}
          describedBy="kind-error"
          onChange={actions.chooseCategory}
        />
        {category && (
          <ChipGroup
            name={`Kind of ${CATEGORIES[category].label.toLowerCase()}`}
            value={subcategory}
            options={CATEGORIES[category].subcategories.map((id) => ({
              id,
              label: id[0].toUpperCase() + id.slice(1),
            }))}
            onChange={(id) => actions.change({ subcategory: id })}
          />
        )}
        <p id="kind-error" className={styles.error} role="alert">
          {wasTried && !category && 'Pick one, so it goes in the right place'}
        </p>
      </div>

      <div className={styles.question}>
        <p className={styles.color}>
          {color ? (
            <>
              <span
                className={styles.dot}
                style={{ background: GARMENT_COLORS[color] }}
              />
              {COLORS[color].label}
            </>
          ) : (
            'What colour is it?'
          )}
        </p>
        <div
          ref={colorRef}
          className={styles.swatches}
          role="group"
          aria-label="Colour"
          aria-describedby="color-error"
        >
          {Object.entries(COLORS).map(([id, { label }]) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === color}
              aria-label={label}
              title={label}
              onClick={() => actions.change({ color: id })}
            >
              <span style={{ background: GARMENT_COLORS[id] }} />
            </button>
          ))}
        </div>
        <p id="color-error" className={styles.error} role="alert">
          {wasTried && !color && 'Pick the closest one, so it can be matched'}
        </p>
      </div>

      <details className={styles.more}>
        <summary>
          Pattern and warmth <span className={styles.quiet}>our guess</span>
        </summary>
        <div className={styles.question}>
          <ChipGroup
            name="Pattern"
            value={pattern}
            options={PATTERN_OPTIONS}
            onChange={(id) => actions.change({ pattern: id })}
          />
          <ChipGroup
            name="Warmth"
            value={warmth ?? guessWarmth(category)}
            options={WARMTH_OPTIONS}
            onChange={(id) => actions.change({ warmth: id })}
          />
        </div>
      </details>

      <input
        className={styles.name}
        aria-label="Name"
        placeholder="Name it (optional)"
        maxLength={60}
        autoComplete="off"
        value={name}
        onChange={(event) => actions.change({ name: event.target.value })}
      />

      {/* Always here, so that screen readers notice when the number changes */}
      <div role="status">
        {preview && <NewLooks category={category} preview={preview} />}
      </div>

      {hasFailed && (
        <p className={styles.error} role="alert">
          That did not work. Please try again.
        </p>
      )}
      <div className={styles.actions}>
        <Button type="submit" variant="primary">
          Add it
        </Button>
        <Button onClick={actions.skip}>Just looking</Button>
      </div>
    </form>
  )
}

// How many looks the piece would add. Bags and accessories are not counted,
// because they go beside a look and do not make a new one.
function NewLooks({ category, preview: { lookCount, examples } }) {
  if (category === 'bag' || category === 'accessory') return null
  return (
    <div className={styles.looks}>
      <p>
        <span className={styles.number}>{lookCount}</span>
        <br />
        {lookCount === 1 ? 'new look' : 'new looks'}
      </p>
      <div className={styles.examples} aria-hidden="true">
        {examples.map((look) => (
          <span key={look.id}>
            <OutfitFigure look={look} isDecorative />
          </span>
        ))}
      </div>
    </div>
  )
}

export default PieceForm
