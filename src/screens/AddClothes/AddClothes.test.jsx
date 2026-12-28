import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { createLook } from '../../domain/outfit/look.js'
import { makePiece } from '../../test/builders.js'
import { AddClothesContent } from './AddClothes.jsx'
import { checkFile, checkSize } from './readPhoto.js'

const empty = {
  category: null,
  subcategory: null,
  color: null,
  pattern: 'solid',
  warmth: null,
  name: '',
  photo: null,
}
const shirt = {
  ...empty,
  category: 'top',
  subcategory: 'shirt',
  color: 'white',
}

function render(state) {
  return renderToStaticMarkup(
    <AddClothesContent
      step="pick"
      draft={empty}
      problem={null}
      preview={null}
      samples={[]}
      waiting={0}
      hasFailed={false}
      actions={{}}
      {...state}
    />,
  )
}

describe('Add clothes', () => {
  it('starts with a photo or a sample', () => {
    const html = render({ samples: [{ ...shirt, label: 'A white shirt' }] })
    expect(html).toContain('Choose photos')
    expect(html).toContain('Camera')
    expect(html).toContain('aria-label="A white shirt"')
    expect(html).toContain('Photos stay in this browser tab')
  })

  it('asks only for the kind and colour of a photo', () => {
    const html = render({ step: 'check', draft: { ...empty, photo: 'blob:x' } })
    expect(html).toContain('src="blob:x"')
    expect(html).toContain('What is it?')
    expect(html).toContain('What colour is it?')
    expect(html).not.toContain('new look')
  })

  it('shows the kinds that belong to the category, and the new looks', () => {
    const look = createLook({
      top: makePiece({ id: 'new' }),
      bottom: makePiece({ id: 'b', category: 'bottom' }),
      shoes: makePiece({ id: 's', category: 'shoes', subcategory: 'boots' }),
    })
    const preview = { duplicate: null, lookCount: 1, examples: [look] }
    const html = render({ step: 'check', draft: shirt, preview })
    expect(html).toContain('aria-label="Kind of top"')
    expect(html).toContain('aria-pressed="true" aria-label="Shirt"')
    expect(html).toMatch(/>1<\/span><br\/>new look</)
    expect(html).toContain('Placeholder drawings')
  })

  it('does not count looks for a bag', () => {
    const draft = { ...shirt, category: 'bag', subcategory: 'tote' }
    const preview = { duplicate: null, lookCount: 0, examples: [] }
    expect(render({ step: 'check', draft, preview })).not.toContain('new look')
  })

  it('asks about a piece that is there already', () => {
    const duplicate = makePiece({ name: 'White poplin shirt' })
    const preview = { duplicate, lookCount: 3, examples: [] }
    const html = render({ step: 'duplicate', draft: shirt, preview })
    expect(html).toContain('Haven’t you got one?')
    expect(html).toContain('White poplin shirt')
    expect(html).toContain('It’s a different one')
  })

  it('explains a problem and how many photos wait', () => {
    const problem = { title: 'That isn’t a photo.', text: 'Choose a JPG.' }
    const html = render({ step: 'problem', problem, waiting: 2 })
    expect(html).toContain('That isn’t a photo.')
    expect(html).toContain('2 more')
    expect(html).toContain('Go to the next photo')
  })
})

describe('photo checks', () => {
  const photo = { type: 'image/jpeg', name: 'shirt.jpg', size: 2e6 }

  it('accepts a normal photo', () => {
    expect(checkFile(photo)).toBeNull()
    expect(checkSize(300, 400)).toBeNull()
  })

  it('explains what is wrong with the others', () => {
    expect(checkFile({ ...photo, type: 'text/plain' }).title).toMatch('photo')
    expect(checkFile({ ...photo, type: '', name: 'a.HEIC' }).title).toMatch(
      'HEIC',
    )
    expect(checkFile({ ...photo, size: 12.1e6 }).title).toMatch('13 MB')
    expect(checkSize(299, 900).title).toMatch('299 × 900')
  })
})
