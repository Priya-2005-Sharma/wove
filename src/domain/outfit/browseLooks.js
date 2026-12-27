import { findLook, keepOnePerOutfit } from './look.js'
import { pickExtras } from './pickExtras.js'
import { recommendLooks } from './recommendLooks.js'
import { getDaysSinceWorn } from './scoreLook.js'
import { validateLook } from './validateLook.js'

const FORGOTTEN = 14 // days without wearing a piece

/*
  The looks for the Every look screen, best first. Each main outfit appears once,
  in its best version, so the list is not the same clothes with other shoes.
  show:
    'all'        everything the wardrobe can make
    'saved'      the saved looks, newest first
    'forgotten'  looks with a top, bottom or dress not worn for a while. Layers
                 and shoes do not count: one old coat goes with everything
    'occasion'   looks that are right for the occasion in the context
*/
export function browseLooks(show, pieces, context, savedLooks) {
  if (show === 'saved') return listSaved(savedLooks, pieces, context)

  const ranked = recommendLooks(pieces, context, Infinity)
  switch (show) {
    case 'all':
      return keepOnePerOutfit(ranked)
    case 'forgotten':
      return keepOnePerOutfit(
        ranked.filter(({ slots }) =>
          [slots.dress, slots.top, slots.bottom].some(
            (piece) => piece && getDaysSinceWorn(piece, context) >= FORGOTTEN,
          ),
        ),
      )
    case 'occasion':
      return keepOnePerOutfit(
        ranked.filter(({ reasons }) =>
          reasons.every(({ rule, ok }) => rule !== 'occasion' || ok),
        ),
      )
    default:
      throw new Error(`Unknown list of looks: ${show}`)
  }
}

// Leaves out looks that cannot be worn now, such as with a piece in the laundry.
// They stay saved, and come back when the piece does.
function listSaved(savedLooks, pieces, context) {
  return savedLooks
    .toSorted((a, b) => b.savedOn.localeCompare(a.savedOn))
    .map(({ lookId }) => findLook(lookId, pieces))
    .filter((look) => look && validateLook(look).isValid)
    .map((look) => ({ ...look, extras: pickExtras(look, pieces, context) }))
}
