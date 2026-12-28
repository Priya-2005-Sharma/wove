const DAY = 24 * 60 * 60 * 1000

// Whole days from one "YYYY-MM-DD" date to a later one.
export function daysBetween(earlier, later) {
  return Math.round((Date.parse(later) - Date.parse(earlier)) / DAY)
}

// addDays('2026-12-27', 2) gives '2026-12-29'
export function addDays(date, days) {
  return subtractDays(date, -days)
}

// subtractDays('2026-12-27', 2) gives '2026-12-25'
export function subtractDays(date, days) {
  return new Date(Date.parse(date) - days * DAY).toISOString().slice(0, 10)
}
