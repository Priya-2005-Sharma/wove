// How often each piece was worn, such as { p1: 2 }. Pieces that were never worn
// are left out.
export function countWears(wearHistory) {
  const times = {}
  for (const id of wearHistory.flatMap((entry) => entry.pieceIds)) {
    times[id] = (times[id] ?? 0) + 1
  }
  return times
}
