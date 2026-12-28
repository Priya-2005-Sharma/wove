import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { findLook } from '../../domain/outfit/look.js'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import { ProfileContent } from './Profile.jsx'

const pieces = makeWardrobe()
const look = findLook('top:shirt|bottom:trousers|layer:-|shoes:loafers', pieces)

function render({ preferences, learning, ...changes } = {}) {
  const profile = {
    preferences: {
      ...makeContext().preferences,
      preferredColors: ['cream'],
      avoidedColors: ['black'],
      ...preferences,
    },
    examples: { relaxed: look, tailored: look, minimal: null },
    learning: { favorite: null, warmthShift: 0, canForget: false, ...learning },
    pieceCount: 21,
    ...changes,
  }
  return renderToStaticMarkup(<ProfileContent profile={profile} actions={{}} />)
}

describe('Profile', () => {
  it('marks the chosen style, and says how each colour stands', () => {
    const html = render()
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
    expect(html).toMatch(/aria-pressed="true".*Tailored/)
    expect(html).toContain('aria-label="Cream: more of it"')
    expect(html).toContain('aria-label="Black: never"')
    expect(html).toContain('aria-label="Navy: fine"')
  })

  it('says what it learned', () => {
    expect(render()).toContain('Nothing yet')
    const learning = { favorite: pieces[0], warmthShift: 1, canForget: true }
    const html = render({ learning })
    expect(html).toContain('You reach for this. You like to be a little warmer.')
    expect(html).toContain('aria-label="Forget it all"')
  })

  it('hides it when learning is off', () => {
    const html = render({
      preferences: { learnFromFeedback: false },
      learning: { favorite: pieces[0], warmthShift: 0, canForget: true },
    })
    expect(html).toContain('aria-checked="false"')
    expect(html).toContain('>Off<')
    expect(html).not.toContain('Forget it all')
  })

  it('keeps the Prototype note, and has no sign-in or Try-On', () => {
    const html = render()
    expect(html).toContain('Nothing leaves this page, and it resets when')
    expect(html).not.toMatch(/log out|try on/i)
  })

  it('offers to delete the pieces, or the samples when there are none', () => {
    expect(render()).toContain('Delete all 21')
    const html = render({ pieceCount: 0 })
    expect(html).not.toContain('Delete all')
    expect(html).toContain('Use the samples')
  })
})
