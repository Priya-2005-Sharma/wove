/*
  How someone feels about a colour: 'more' (wants to wear it more), 'never'
  (keeps it out of every look) or 'fine'.
*/
export function getTaste({ preferredColors, avoidedColors }, color) {
  // Avoiding wins, as it does in the outfit rules.
  if (avoidedColors.includes(color)) return 'never'
  return preferredColors.includes(color) ? 'more' : 'fine'
}

const NEXT = { fine: 'more', more: 'never', never: 'fine' }

// The preferences to change when a colour is pressed once.
export function changeTaste(preferences, color) {
  const next = NEXT[getTaste(preferences, color)]
  const without = (colors) => colors.filter((other) => other !== color)
  const preferredColors = without(preferences.preferredColors)
  const avoidedColors = without(preferences.avoidedColors)
  if (next === 'more') preferredColors.push(color)
  if (next === 'never') avoidedColors.push(color)
  return { preferredColors, avoidedColors }
}
