import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { browseLooks } from '../../domain/outfit/browseLooks.js'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import LookGrid from './LookGrid.jsx'

const looks = browseLooks('all', makeWardrobe(), makeContext(), [])

function render(changes) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <LookGrid filter="all" looks={looks} savedLooks={[]} {...changes} />
    </MemoryRouter>,
  )
}
const countLooks = (html) => html.match(/Open in Look Studio/g)?.length ?? 0

describe('LookGrid', () => {
  it('links every look to Look Studio', () => {
    const html = render()
    expect(countLooks(html)).toBe(4)
    expect(html).toContain(`look=${encodeURIComponent(looks[0].id)}`)
    expect(html).not.toContain('occasion=')
    expect(html).not.toContain('Show more')
  })

  it('takes the occasion along', () => {
    const html = render({ filter: 'interview', isOccasion: true })
    expect(html).toContain('occasion=interview')
  })

  it('fills the heart of saved looks only', () => {
    const html = render({ savedLooks: [{ lookId: looks[1].id }] })
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
  })

  it('starts with twelve looks and offers more', () => {
    const many = Array.from({ length: 13 }, (_, index) => ({
      ...looks[0],
      id: `look ${index}`,
    }))
    expect(countLooks(render({ looks: many }))).toBe(12)
    expect(render({ looks: many })).toContain('Show more')
    expect(render({ looks: many.slice(1) })).not.toContain('Show more')
  })

  it('explains an empty list', () => {
    const renderEmpty = (filter) => render({ filter, looks: [] })
    expect(renderEmpty('saved')).toContain('Press the heart')
    expect(renderEmpty('forgotten')).toContain('Nothing forgotten')
    expect(renderEmpty('interview')).toContain('suits this yet')
  })
})
