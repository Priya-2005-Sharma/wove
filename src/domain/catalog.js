/*
  The values a wardrobe piece and a person's preferences may use. This is the
  reference for the data model: anything not listed here is not allowed.
  The sample data is checked against these lists by a test.
*/

// category -> its label, and the subcategories it may have
export const CATEGORIES = {
  top: {
    label: 'Top',
    subcategories: ['t-shirt', 'shirt', 'jumper', 'sweatshirt'],
  },
  bottom: {
    label: 'Bottom',
    subcategories: ['trousers', 'jeans', 'skirt', 'shorts'],
  },
  dress: {
    label: 'Dress',
    subcategories: ['shirt dress', 'midi dress', 'jumpsuit'],
  },
  layer: {
    label: 'Layer',
    subcategories: ['blazer', 'cardigan', 'coat', 'trench coat', 'raincoat'],
  },
  shoes: {
    label: 'Shoes',
    subcategories: ['trainers', 'loafers', 'boots', 'sandals'],
  },
  bag: {
    label: 'Bag',
    subcategories: ['tote', 'crossbody', 'backpack'],
  },
  accessory: {
    label: 'Accessory',
    subcategories: ['scarf', 'belt', 'hat', 'jewellery'],
  },
}

// Subcategories that keep the rain off
export const RAINPROOF = ['trench coat', 'raincoat']

// Only "available" pieces are used in looks. "archived" means put away.
export const AVAILABILITY = ['available', 'laundry', 'archived']

export const PATTERNS = ['solid', 'striped', 'checked', 'floral']
export const SEASONS = ['spring', 'summer', 'autumn', 'winter']

// warmth:    0 none, 1 light, 2 medium, 3 very warm
// formality: 0 very casual to 3 very formal. Decimals are allowed.
export const SCALE = { min: 0, max: 3 }

// Neutral colours go with anything. Two different non-neutral colours compete.
export const COLORS = {
  white: { label: 'White', isNeutral: true },
  cream: { label: 'Cream', isNeutral: true },
  navy: { label: 'Navy', isNeutral: true },
  denim: { label: 'Denim', isNeutral: true },
  camel: { label: 'Camel', isNeutral: true },
  brown: { label: 'Brown', isNeutral: true },
  tan: { label: 'Tan', isNeutral: true },
  black: { label: 'Black', isNeutral: true },
  grey: { label: 'Grey', isNeutral: true },
  burgundy: { label: 'Burgundy', isNeutral: false },
  olive: { label: 'Olive', isNeutral: false },
  red: { label: 'Red', isNeutral: false },
  rust: { label: 'Rust', isNeutral: false },
  green: { label: 'Green', isNeutral: false },
  blue: { label: 'Blue', isNeutral: false },
  pink: { label: 'Pink', isNeutral: false },
  yellow: { label: 'Yellow', isNeutral: false },
  purple: { label: 'Purple', isNeutral: false },
}

// formalityShift: how a style moves an occasion's ideal formality.
export const STYLES = {
  relaxed: { label: 'Relaxed', formalityShift: -0.45 },
  tailored: { label: 'Tailored', formalityShift: 0.4 },
  minimal: { label: 'Pared back', formalityShift: 0 },
}

// maxRepeats: how often one top, bottom or dress may appear in a list of
// recommendations, as long as there are enough other looks to fill it.
export const VARIETY = {
  low: { label: 'Repeat my favourites', maxRepeats: Infinity },
  medium: { label: 'Some variety', maxRepeats: 3 },
  high: { label: 'As different as possible', maxRepeats: 2 },
}

export const REJECTION_REASONS = {
  tooWarm: 'Too warm',
  tooDressy: 'Too dressy',
  woreLately: 'Wore it lately',
  notToday: 'Just not today',
}

// From this many days on, a piece counts as unworn for long.
export const LONG_UNWORN = 14

// A piece worn fewer times than this counts as rarely worn.
export const RARELY_WORN = 3

// How a worn look felt. warmthShift: how much warmer the next looks should be.
export const COMFORT = {
  cold: { label: 'Too cold', warmthShift: 1 },
  right: { label: 'Just right', warmthShift: 0 },
  warm: { label: 'Too warm', warmthShift: -1 },
}
