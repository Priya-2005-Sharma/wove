// Yes or no questions about one piece at a time.
import { LIMITS } from './scoringWeights.js'

// A piece suits the weather if it is made for one of that weather's seasons.
export function matchesWeather(piece, weather) {
  return piece.seasons.some((season) => weather.seasons.includes(season))
}

// Rules out the extremes: trainers for an interview, a blazer for the weekend.
export function matchesOccasion(piece, occasion) {
  if (occasion.formality > LIMITS.formalOccasion) {
    return piece.formality >= LIMITS.formalPieceMin
  }
  if (occasion.formality < LIMITS.casualOccasion) {
    return piece.formality <= LIMITS.casualPieceMax
  }
  return true
}

export function matchesPreferences(piece, { avoidedColors }) {
  return (
    !avoidedColors.includes(piece.primaryColor) &&
    !avoidedColors.includes(piece.secondaryColor)
  )
}
