import { pickExtras } from './pickExtras.js'
import { scoreLook } from './scoreLook.js'

// Adds what a screen shows beside a look: its score, reasons, bag and accessory.
export function completeLook(look, pieces, context) {
  return {
    ...look,
    ...scoreLook(look, context),
    extras: pickExtras(look, pieces, context),
  }
}
