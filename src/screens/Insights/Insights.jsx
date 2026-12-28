import { useLocation, useNavigate, useSearchParams } from 'react-router'
import Toast from '../../components/ui/Toast.jsx'
import NoLooks from '../../components/wardrobe/NoLooks.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import EmptyWardrobe from '../Wardrobe/EmptyWardrobe.jsx'
import PieceDetails from '../Wardrobe/PieceDetails.jsx'
import { useWardrobe } from '../Wardrobe/useWardrobe.js'
import WardrobeHeader from '../Wardrobe/WardrobeHeader.jsx'
import Findings from './Findings.jsx'
import styles from './Insights.module.css'
import { useInsights } from './useInsights.js'
import WearChart from './WearChart.jsx'

// How the wardrobe is used. /wardrobe/insights?piece=p1 also opens that piece's
// details on top, as in the wardrobe itself.
function Insights() {
  const { insights, hasFailed } = useInsights()
  const { wardrobe, toast, closeToast, actions } = useWardrobe()
  const [searchParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()

  const pieceId = searchParams.get('piece')
  const piece = wardrobe?.pieces.find(({ id }) => id === pieceId)
  usePageTitle(piece?.name ?? 'Insights')

  function closeDetails() {
    if (state?.isFromChart) {
      navigate(-1)
    } else {
      // Opened from a link: Insights takes its place.
      navigate('/wardrobe/insights', { replace: true })
    }
  }

  return (
    <>
      <WardrobeHeader />

      {hasFailed && (
        <p role="alert">
          Your insights could not load. Please reload the page.
        </p>
      )}
      {!insights && !hasFailed && (
        <p className={styles.quiet} role="status">
          Counting what you wear…
        </p>
      )}
      {insights && <InsightsContent insights={insights} />}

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

// Everything under the title, for any state of the wardrobe.
export function InsightsContent({ insights }) {
  const { hasPieces, hasWears, wears, pairings, missing } = insights
  if (!hasPieces) return <EmptyWardrobe />

  return (
    <>
      <WearChart wears={wears} hasWears={hasWears} />
      {pairings.length === 0 && <NoLooks missing={missing} />}
      <Findings insights={insights} />
      <div className={styles.note}>
        <PlaceholderNote pieces={wears.map(({ piece }) => piece)} />
      </div>
    </>
  )
}

export default Insights
