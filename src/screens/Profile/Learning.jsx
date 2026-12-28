import { useRef } from 'react'
import IconButton from '../../components/ui/IconButton.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import styles from './Profile.module.css'

function describe({ favorite, warmthShift }) {
  const facts = []
  if (favorite) facts.push('You reach for this.')
  if (warmthShift > 0) facts.push('You like to be a little warmer.')
  if (warmthShift < 0) facts.push('You like to be a little cooler.')
  return facts.join(' ') || 'Nothing yet'
}

// What Wove makes of the likes and the answers after wearing a look.
function Learning({ isOn, learning, actions }) {
  const headingRef = useRef(null)
  const { favorite, canForget } = learning

  function forget() {
    // The button is about to disappear, so focus needs another place.
    headingRef.current.focus()
    actions.forget()
  }

  return (
    <section>
      <h2 ref={headingRef} tabIndex={-1}>
        What it learned
      </h2>
      <div className={styles.learned}>
        {isOn && favorite && (
          <span className={styles.cell}>
            <GarmentImage piece={favorite} />
          </span>
        )}
        <p>{isOn ? describe(learning) : 'Off'}</p>
        {isOn && canForget && (
          <IconButton icon="trash" label="Forget it all" onClick={forget} />
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        className={styles.switch}
        onClick={() => actions.setLearning(!isOn)}
      >
        <span className={styles.track} />
        Learn from me
      </button>
    </section>
  )
}

export default Learning
