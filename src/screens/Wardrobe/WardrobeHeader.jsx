import { NavLink } from 'react-router'
import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import styles from './Wardrobe.module.css'

// The title and the two views of the wardrobe. Insights uses it too.
function WardrobeHeader() {
  return (
    <ScreenHeader title="Wardrobe">
      <nav className={styles.views} aria-label="Wardrobe views">
        {/* "end" stops Pieces from also matching /wardrobe/insights */}
        <NavLink to="/wardrobe" end>
          Pieces
        </NavLink>
        <NavLink to="/wardrobe/insights">Insights</NavLink>
      </nav>
    </ScreenHeader>
  )
}

export default WardrobeHeader
