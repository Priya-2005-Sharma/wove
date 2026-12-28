/*
  The shape of Wove's data, written as comments (JSDoc). No code runs here.
  Editors read it to show hints, and each shape can become a database table.
  Dates are text such as "2026-12-27". Allowed values are in catalog.js.
*/

/**
 * One item in the wardrobe.
 * @typedef {object} Piece
 * @property {string} id              Never changes, even if the piece is renamed
 * @property {string} name
 * @property {string} category        A key of CATEGORIES
 * @property {string} subcategory     One listed under that category
 * @property {string} primaryColor    A key of COLORS
 * @property {string|null} secondaryColor
 * @property {string} pattern         One of PATTERNS
 * @property {number} warmth          0 (none) to 3 (very warm)
 * @property {number} formality       0 (very casual) to 3 (very formal)
 * @property {string[]} seasons       One or more of SEASONS
 * @property {string} availability    One of AVAILABILITY
 * @property {string|null} originalImage   The photo as it was added
 * @property {string|null} processedImage  A cleaned-up version of that photo
 */

/**
 * @typedef {object} Preferences
 * @property {string[]} preferredColors
 * @property {string[]} avoidedColors       Never recommended
 * @property {string[]} preferredOccasions  Occasion ids, most common first
 * @property {string} usualWeather          A weather id
 * @property {string} style                 A key of STYLES
 * @property {string} variety               A key of VARIETY
 * @property {boolean} learnFromFeedback
 */

/**
 * @typedef {object} Occasion
 * @property {string} id
 * @property {string} label      For buttons: "The office"
 * @property {string} phrase     For sentences: "the office"
 * @property {number} formality  The ideal average, on the same scale as a piece
 */

/**
 * @typedef {object} Weather
 * @property {string} id
 * @property {string} label
 * @property {number} temperature
 * @property {number} warmth     The ideal total for a look, not counting shoes
 * @property {string[]} seasons
 * @property {boolean} isWet
 */

/**
 * An outfit. It is worked out from the pieces and never stored: its id is
 * enough to rebuild it. "slots" has one entry per category, null when empty.
 * @typedef {object} Look
 * @property {string} id
 * @property {Object<string, Piece|null>} slots
 */

/**
 * @typedef {object} SavedLook
 * @property {string} lookId
 * @property {string} savedOn
 */

/**
 * What is planned for one day.
 * @typedef {object} DayPlan
 * @property {string} date
 * @property {string|null} lookId     Null when nothing is planned
 * @property {string|null} occasion   Null for the usual occasion of that day
 */

/**
 * @typedef {object} WearEntry
 * @property {string} id
 * @property {string} lookId
 * @property {string[]} pieceIds
 * @property {string} occasion
 * @property {string} wornOn
 * @property {string|null} [comfort]  A key of COMFORT, once the person has said
 */

/**
 * @typedef {object} Feedback
 * @property {string} id
 * @property {string} lookId
 * @property {string[]} pieceIds
 * @property {"liked"|"rejected"} reaction
 * @property {string|null} reason   Only for "rejected": see REJECTION_REASONS
 * @property {string} occasion
 * @property {string} weather
 * @property {string} givenOn
 */

export {}
