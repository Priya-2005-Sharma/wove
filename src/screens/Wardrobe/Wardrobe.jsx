import { NavLink, useLocation, useNavigate, useParams } from 'react-router'
import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import Toast from '../../components/ui/Toast.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import PieceBrowser from './PieceBrowser.jsx'
import PieceDetails from './PieceDetails.jsx'
import { useWardrobe } from './useWardrobe.js'
import styles from './Wardrobe.module.css'

// Every piece. An address with a piece in it, such as /wardrobe/p1, also opens
// that piece's details on top.
function Wardrobe() {
  const { pieceId } = useParams()
  const { state, search } = useLocation()
  const navigate = useNavigate()
  const { wardrobe, hasFailed, toast, closeToast, actions } = useWardrobe()

  const piece = wardrobe?.pieces.find(({ id }) => id === pieceId)
  usePageTitle(piece?.name ?? 'Wardrobe')

  function closeDetails() {
    if (state?.isFromGrid) {
      navigate(-1)
    } else {
      // Opened from another screen or a link: the grid takes its place.
      navigate({ pathname: '/wardrobe', search }, { replace: true })
    }
  }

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
      {wardrobe && pieceId && (
        <PieceDetails
          key={pieceId}
          piece={piece}
          wear={wardrobe.wear}
          actions={actions}
          onClose={closeDetails}
        />
      )}
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}

export default Wardrobe
