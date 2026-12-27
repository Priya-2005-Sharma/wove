import { describe, expect, it } from 'vitest'
import { makePiece } from '../../test/builders.js'
import { CATEGORIES } from '../catalog.js'
import { layoutLook, PIECE_RATIOS } from './layoutLook.js'
import { createLook } from './look.js'

const make = (category, subcategory) =>
  makePiece({ id: subcategory, category, subcategory })

const top = make('top', 'shirt')
const bottom = make('bottom', 'trousers')
const shoes = make('shoes', 'loafers')
const layer = make('layer', 'trench coat')
const dress = make('dress', 'midi dress')
const bag = make('bag', 'tote')
const belt = make('accessory', 'belt')

const basic = createLook({ top, bottom, shoes })
const layered = createLook({ top, bottom, shoes, layer })

function getPlace(look, piece, extras) {
  return layoutLook(look, extras).find((place) => place.piece.id === piece.id)
}

const getCenter = (place) => place.left + place.width / 2

describe('layoutLook', () => {
  it('has a ratio for every subcategory', () => {
    const subcategories = Object.values(CATEGORIES).flatMap(
      (category) => category.subcategories,
    )
    expect(Object.keys(PIECE_RATIOS).sort()).toEqual(subcategories.sort())
  })

  it('places each piece of the look once', () => {
    const ids = layoutLook(layered).map((place) => place.piece.id)
    expect(ids.sort()).toEqual(['loafers', 'shirt', 'trench coat', 'trousers'])
  })

  it('puts the top above the bottom, and shoes below both', () => {
    const tops = [top, bottom, shoes].map((piece) => getPlace(basic, piece).top)
    expect(tops).toEqual([0, 36, 76])
  })

  it('moves the top and bottom left to make room for a layer', () => {
    expect(getCenter(getPlace(basic, top))).toBeCloseTo(40, 0)
    expect(getCenter(getPlace(layered, top))).toBeCloseTo(31, 0)
    expect(getCenter(getPlace(layered, layer))).toBeCloseTo(71, 0)
  })

  it('tucks the top over the bottom, and the layer over both', () => {
    const [back, middle, front] = [bottom, top, layer].map(
      (piece) => getPlace(layered, piece).order,
    )
    expect(back).toBeLessThan(middle)
    expect(middle).toBeLessThan(front)
  })

  it('adds a bag and an accessory only when they are given', () => {
    expect(layoutLook(basic)).toHaveLength(3)
    expect(layoutLook(basic, { bag, accessory: null })).toHaveLength(4)
    expect(layoutLook(basic, { bag, accessory: belt })).toHaveLength(5)
  })

  it('keeps a bag that is part of the look when the extra is empty', () => {
    const look = createLook({ top, bottom, shoes, bag })
    expect(getPlace(look, bag, { bag: null })).toBeDefined()
  })

  it('keeps the shape of every piece, and keeps it inside the figure', () => {
    for (const [category, { subcategories }] of Object.entries(CATEGORIES)) {
      for (const subcategory of subcategories) {
        const piece = make(category, subcategory)
        for (const base of [{}, { layer }]) {
          const place = getPlace(createLook({ ...base, [category]: piece }), piece)
          const ratio = place.width / (place.height * 1.13)
          expect(ratio, subcategory).toBeCloseTo(PIECE_RATIOS[subcategory], 1)
          expect(place.left, subcategory).toBeGreaterThanOrEqual(-2)
          expect(place.left + place.width).toBeLessThanOrEqual(102.1)
          expect(place.top + place.height).toBeLessThanOrEqual(100)
        }
      }
    }
  })

  it('lays out a dress without a top or bottom', () => {
    const look = createLook({ dress, shoes })
    expect(layoutLook(look)).toHaveLength(2)
    expect(getPlace(look, dress).height).toBe(74)
  })
})
