import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getSetup } from '../../services/wardrobeService.js'
import { SetupContent } from './Setup.jsx'
import { describeStart, getNeed, rulesOutAll, toggle } from './useSetup.js'

const setup = await getSetup()
const first = {
  occasions: ['office'],
  style: 'relaxed',
  avoidedColors: [],
  weather: 'cool',
  pieceIds: [],
}

function render(step, changes) {
  const answers = { ...first, ...changes }
  return renderToStaticMarkup(
    <SetupContent
      setup={setup}
      answers={answers}
      step={step}
      need={getNeed(step, answers, setup.pieces)}
      showNeed
      actions={{}}
    />,
  )
}

const countPressed = (html) => html.match(/aria-pressed="true"/g)?.length ?? 0

describe('Setup', () => {
  it('asks for places first, where several can be chosen', () => {
    const html = render(0, { occasions: ['office', 'date'] })
    expect(html).toContain('Where do you go?')
    expect(html).toContain('Dinner date')
    expect(countPressed(html)).toBe(2)
    expect(html).not.toMatch(/>Skip<|>Back</)
  })

  it('needs at least one place', () => {
    const html = render(0, { occasions: [] })
    expect(html).toContain('Pick at least one.')
    expect(html).toContain('aria-disabled="true"')
  })

  it('shows one style, the weather, and can skip or go back', () => {
    expect(countPressed(render(1))).toBe(1)
    const html = render(3)
    expect(html).toContain('Cool, 14°')
    expect(countPressed(html)).toBe(1)
    expect(html).toMatch(/>Skip<.*>Back</)
  })

  it('warns when the colours leave no look', () => {
    expect(render(2, { avoidedColors: ['white'] })).not.toContain('rules out')
    expect(render(2, { avoidedColors: ['white', 'burgundy'] })).toContain(
      'rules out every look',
    )
    expect(rulesOutAll(setup.pieces, ['burgundy', 'cream'])).toBe(true)
  })

  it('needs a whole look to finish', () => {
    expect(render(4, { pieceIds: ['p2', 'p4'] })).toContain('and shoes first')
    const html = render(4, { pieceIds: ['p2', 'p4', 'p9'] })
    expect(html).toContain('3 of 6')
    expect(html).toContain('aria-disabled="false"')
    expect(html).toContain('Use my own photos instead')
  })
})

describe('the small parts', () => {
  it('adds and removes, and keeps the order of choosing', () => {
    expect(toggle(['office'], 'date')).toEqual(['office', 'date'])
    expect(toggle(['office', 'date'], 'office')).toEqual(['date'])
  })

  it('says what the first pieces can make', () => {
    const date = { phrase: 'a dinner date' }
    expect(describeStart(3, 1, date)).toBe(
      '3 pieces, 1 look. This is the best one for a dinner date.',
    )
    expect(describeStart(3, 0, date)).toContain('0 looks. Your colours')
  })
})
