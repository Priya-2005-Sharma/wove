// days: a whole number, or undefined if the piece was never worn.
export function describeLastWorn(days) {
  if (days === undefined) return 'Not worn yet'
  if (days === 0) return 'Today'
  return days === 1 ? '1 day ago' : `${days} days ago`
}
