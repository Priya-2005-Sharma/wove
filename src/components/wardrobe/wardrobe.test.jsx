import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CATEGORIES, COLORS } from '../../domain/catalog.js'
import { createLook } from '../../domain/outfit/look.js'
import { makePiece } from '../../test/builders.js'
import { GARMENT_COLORS } from './garmentColors.js'
import GarmentImage from './GarmentImage.jsx'
import LookThumb from './LookThumb.jsx'
import OutfitFigure from './OutfitFigure.jsx'
import PlaceholderNote from './PlaceholderNote.jsx'
import { placeholderShapes } from './placeholderShapes.js'

/*
  These tests turn a component into its HTML text and read it. That needs no
  browser, but it cannot click or measure: those are checked by eye for now.
*/

const knit = makePiece({
  id: 'knit',
  name: 'Red knit',
  subcategory: 'jumper',
  primaryColor: 'red',
})
const jeans = makePiece({
  id: 'jeans',
  name: 'Blue jeans',
  category: 'bottom',
  subcategory: 'jeans',
  primaryColor: 'denim',
})
const shoes = makePiece({
  id: 'shoes',
  name: 'White trainers',
  category: 'shoes',
  subcategory: 'trainers',
})
const bag = makePiece({
  id: 'bag',
  name: 'Tan tote',
  category: 'bag',
  subcategory: 'tote',
})
const look = createLook({ top: knit, bottom: jeans, shoes })

const count = (html, text) => html.split(text).length - 1

describe('placeholder artwork', () => {
  it('has a shape for every subcategory', () => {
    const subcategories = Object.values(CATEGORIES).flatMap(
      (category) => category.subcategories,
    )
    expect(Object.keys(placeholderShapes).sort()).toEqual(subcategories.sort())
  })

  it('has a screen colour for every clothing colour', () => {
    expect(Object.keys(GARMENT_COLORS).sort()).toEqual(
      Object.keys(COLORS).sort(),
    )
  })
})

describe('GarmentImage', () => {
  const render = (changes, props) =>
    renderToStaticMarkup(
      <GarmentImage piece={{ ...knit, ...changes }} {...props} />,
    )

  it('draws a labelled placeholder in the colour of the piece', () => {
    const html = render()
    expect(html).toContain('aria-label="Red knit (placeholder drawing)"')
    expect(html).toContain(GARMENT_COLORS.red)
    expect(html).not.toContain('<img')
  })

  it('draws a pattern in the secondary colour', () => {
    expect(render()).not.toContain('<pattern')
    const html = render({ pattern: 'striped', secondaryColor: 'yellow' })
    expect(html).toContain('<pattern')
    expect(html).toContain(GARMENT_COLORS.yellow)
  })

  it('gives every patterned piece its own pattern id', () => {
    const striped = { ...knit, pattern: 'striped' }
    const html = renderToStaticMarkup(
      <>
        <GarmentImage piece={striped} />
        <GarmentImage piece={striped} />
      </>,
    )
    const ids = [...html.matchAll(/<pattern id="([^"]+)"/g)].map((m) => m[1])
    expect(new Set(ids).size).toBe(2)
  })

  it('prefers the cleaned-up photo, then the original', () => {
    const both = render({ originalImage: 'a.jpg', processedImage: 'b.png' })
    expect(both).toContain('src="b.png"')
    expect(both).not.toContain('a.jpg')
    const original = render({ originalImage: 'a.jpg' })
    expect(original).toContain('src="a.jpg"')
    expect(original).toContain('aria-label="Red knit"')
  })

  it('says "No photo" for a kind of piece that has no drawing', () => {
    expect(render({ subcategory: 'cape' })).toContain('No photo')
  })

  it('is hidden from screen readers when decorative', () => {
    const html = render({}, { isDecorative: true })
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain('aria-label')
  })
})

describe('OutfitFigure', () => {
  it('names every piece once, including the extras', () => {
    const html = renderToStaticMarkup(
      <OutfitFigure look={look} extras={{ bag, accessory: null }} />,
    )
    expect(count(html, 'role="img"')).toBe(4)
    for (const piece of [knit, jeans, shoes, bag]) {
      expect(count(html, `aria-label="${piece.name} `)).toBe(1)
    }
  })
})

describe('LookThumb', () => {
  const render = (props) =>
    renderToStaticMarkup(
      <LookThumb look={look} number={3} onSelect={() => {}} {...props} />,
    )

  it('has one label with the number and the pieces', () => {
    const html = render()
    expect(html).toContain(
      'aria-label="Look 3: Red knit, Blue jeans, White trainers"',
    )
    expect(html).toContain('>03<')
    expect(count(html, 'aria-label')).toBe(1)
  })

  it('is circled and marked as pressed only when it is selected', () => {
    expect(render()).toContain('aria-pressed="false"')
    expect(render()).not.toContain('pathLength')
    expect(render({ isSelected: true })).toContain('aria-pressed="true"')
    expect(render({ isSelected: true })).toContain('pathLength')
  })
})

describe('PlaceholderNote', () => {
  it('shows only while a piece is still a drawing', () => {
    const photographed = { ...jeans, processedImage: 'jeans.png' }
    const render = (pieces) =>
      renderToStaticMarkup(<PlaceholderNote pieces={pieces} />)
    expect(render([knit, photographed])).toContain('Placeholder drawings')
    expect(render([photographed])).toBe('')
  })
})
