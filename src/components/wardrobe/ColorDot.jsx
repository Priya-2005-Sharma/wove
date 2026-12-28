import styles from './ColorDot.module.css'
import { GARMENT_COLORS } from './garmentColors.js'

// A colour, and how someone feels about it. taste: see domain colorTaste.js
function ColorDot({ color, taste = 'fine' }) {
  return (
    <span className={styles[taste]}>
      <span
        className={styles.dot}
        style={{ '--dot': GARMENT_COLORS[color] }}
      />
    </span>
  )
}

export default ColorDot
