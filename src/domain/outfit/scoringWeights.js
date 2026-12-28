/*
  Every number used for scoring, and why it is there.

  The main weights come from the approved Variant B prototype, multiplied by 10
  so they read as whole points. outOfSeason and noRainCover are new in this app.
  They are design choices, not measurements: change one here and every score follows.
*/

// Points added to or taken from a look.
export const WEIGHTS = {
  // Every look starts here. It is for comparing looks, not a percentage.
  start: 100,

  // OCCASION: matters most, because the wrong dress code spoils a look.
  // Per 1.0 between the look's average formality and the ideal.
  formalityGap: -22,
  // Once, if any piece is far too casual or too dressy.
  wrongForOccasion: -22,

  // WARMTH: per 1 between the look's total warmth and the ideal.
  warmthGap: -7.5,
  // Once, if that gap is too big. See LIMITS.warmthGap.
  wrongForWeather: -8,
  // Once, if it is wet and nothing keeps the rain off. Large enough that taste
  // and rotation bonuses cannot push a look without cover to the top.
  noRainCover: -20,
  // Per piece not made for this season. Small: a cotton shirt is still a shirt.
  outOfSeason: -5,

  // COLOURS: about as serious as the wrong occasion, because it is easy to see.
  clash: -24,
  // Per colour, for the minimal style only.
  minimalColor: -3,

  // TASTE: small nudges, so taste never beats the occasion or the weather.
  preferredColor: 3,
  // Large, because the person said they never wear it.
  avoidedColor: -20,
  // Per piece from a look they liked. See LIMITS.likesPerPiece.
  liked: 3.5,

  // ROTATION: avoid yesterday's clothes and bring back forgotten ones.
  wornLately: -5,
  // Per day since the most rested piece was worn. See LIMITS.restedDays.
  restedDay: 0.12,
}

// Where each rule starts to matter.
export const LIMITS = {
  // Up to this formality gap a look is still "right" for the occasion.
  formalityGap: 0.75,
  // Up to this warmth gap a look is still "enough" for the weather.
  warmthGap: 1.6,

  // An occasion above 2 is formal: no piece may be below 1.1.
  formalOccasion: 2,
  formalPieceMin: 1.1,
  // An occasion below 1 is casual: no piece may be above 2.5.
  casualOccasion: 1,
  casualPieceMax: 2.5,

  // However often someone was cold or warm, looks shift by at most this much.
  warmthShift: 2,

  // Worn fewer than 2 days ago means today or yesterday.
  wornLatelyDays: 2,
  // The bonus for rest starts after two weeks and stops growing at 40 days.
  restedDays: { from: 14, to: 40 },
  // One favourite piece cannot collect endless points.
  likesPerPiece: 3,
}
