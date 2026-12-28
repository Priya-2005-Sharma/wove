import { useId } from 'react'
import { PIECE_RATIOS } from '../../domain/outfit/layoutLook.js'
import { GARMENT_COLORS, getSeamColor } from './garmentColors.js'
import { placeholderShapes } from './placeholderShapes.js'

const SECOND_SHOE = 'translate(0 52)'

// Small tiles that repeat across the garment, drawn in the secondary colour
// or, without one, in the colour of the seams.
const patternTiles = {
  striped: <path d="M0 2H10" strokeWidth="3" />,
  checked: <path d="M0 5H10M5 0V10" strokeWidth="2" />,
  floral: <path d="M3 3H3.01M8 8H8.01" strokeWidth="3" strokeLinecap="round" />,
}

// A simple drawing that stands in for a photo, in the piece's own colours.
function PlaceholderGarment({ piece }) {
  // Each drawing needs its own pattern id, or they would share one pattern.
  const patternId = useId()
  const { outline, details, isPair } = placeholderShapes[piece.subcategory]
  const tile = patternTiles[piece.pattern]

  const garment = (
    <>
      <path d={outline} fill={GARMENT_COLORS[piece.primaryColor]} />
      {tile && <path d={outline} fill={`url(#${patternId})`} />}
      <path
        d={outline + details}
        fill="none"
        stroke={getSeamColor(piece.primaryColor)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  )

  return (
    <svg
      viewBox={`0 0 ${PIECE_RATIOS[piece.subcategory] * 100} 100`}
      fillRule="evenodd"
      aria-hidden="true"
    >
      {tile && (
        <pattern
          id={patternId}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          stroke={
            GARMENT_COLORS[piece.secondaryColor] ??
            getSeamColor(piece.primaryColor)
          }
        >
          {tile}
        </pattern>
      )}
      {garment}
      {isPair && <g transform={SECOND_SHOE}>{garment}</g>}
    </svg>
  )
}

export default PlaceholderGarment
