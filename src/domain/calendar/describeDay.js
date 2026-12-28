import { addDays } from '../dates.js'

// Dates here have no time, so they are always read and written as UTC.
// Otherwise a time zone could turn a day into the one before.
export function formatDate(date, options) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(
    new Date(date),
  )
}

// "Today" or the day of the week, for the days of the coming week.
export function getDayName(date, today) {
  return date === today ? 'Today' : formatDate(date, { weekday: 'long' })
}

// The same inside a sentence: "Planned for today", "Planned for Friday".
export function getDayInSentence(date, today) {
  return date === today ? 'today' : getDayName(date, today)
}

// For days that have passed: "Today", "Yesterday" or "Tue 22 Dec".
export function describePastDay(date, today) {
  if (date === today) return 'Today'
  if (date === addDays(today, -1)) return 'Yesterday'
  return formatDate(date, { weekday: 'short', day: 'numeric', month: 'short' })
    .replace(',', '')
}
