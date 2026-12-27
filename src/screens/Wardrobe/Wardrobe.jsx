import { NavLink } from 'react-router'
import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import PieceBrowser from './PieceBrowser.jsx'
import { useWardrobe } from './useWardrobe.js'
import styles from './Wardrobe.module.css'

function Wardrobe() {
  usePageTitle('Wardrobe')
  const { wardrobe, hasFailed } = useWardrobe()

  return (
    <>
      <ScreenHeader title="Wardrobe">
        <nav className={styles.views} aria-label="Wardrobe views">
          {/* "end" stops Pieces from also matching /wardrobe/insights */}
          <NavLink to="/wardrobe" end>
            Pieces
          </NavLink>
          <NavLink to="/wardrobe/insights">Insights</NavLink>
        </nav>
      </ScreenHeader>

      {hasFailed && (
        <p role="alert">Your wardrobe could not load. Please reload the page.</p>
      )}
      {!wardrobe && !hasFailed && (
        <p className={styles.quiet} role="status">
          Opening your wardrobe…
        </p>
      )}
      {wardrobe && <PieceBrowser {...wardrobe} />}
    </>
  )
}

export default Wardrobe
