import { useParams } from 'react-router'
import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

function PieceDetails() {
  // Reads the changing part of the address: "p1" in /wardrobe/p1
  const { pieceId } = useParams()

  return (
    <PlaceholderScreen
      name="Piece details"
      links={[{ to: '/wardrobe', label: 'Back to Wardrobe' }]}
    >
      <p>Piece in the address: {pieceId}</p>
    </PlaceholderScreen>
  )
}

export default PieceDetails
