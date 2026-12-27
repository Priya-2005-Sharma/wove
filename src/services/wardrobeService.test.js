import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SAVED = 'top:p2|bottom:p4|layer:p7|shoes:p9'
const NEW_LOOK = 'top:p3|bottom:p6|layer:-|shoes:p10'
const REJECTED_FOR_OFFICE = 'top:p2|bottom:p4|layer:p8|shoes:p9'

let service

// Each test gets a fresh copy of the service, on a fixed date.
beforeEach(async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 27, 9))
  vi.resetModules()
  service = await import('./wardrobeService.js')
})

afterEach(() => {
  vi.useRealTimers()
})

describe('pieces', () => {
  it('returns the sample wardrobe', async () => {
    const pieces = await service.getPieces()
    expect(pieces).toHaveLength(21)
    expect(pieces[0]).toMatchObject({ id: 'p1', name: 'Burgundy knit' })
  })

  it('finds one piece, or gives null', async () => {
    expect((await service.getPiece('p7')).name).toBe('Camel trench')
    expect(await service.getPiece('nope')).toBeNull()
  })

  it('hands out copies, so callers cannot change stored data', async () => {
    const pieces = await service.getPieces()
    pieces[0].name = 'Changed'
    pieces.pop()

    expect((await service.getPieces())[0].name).toBe('Burgundy knit')
    expect(await service.getPieces()).toHaveLength(21)
  })

  it('refuses an availability or a piece it does not know', async () => {
    await expect(service.setAvailability('p1', 'lost')).rejects.toThrow(
      'Unknown availability: lost',
    )
    await expect(service.setAvailability('nope', 'laundry')).rejects.toThrow(
      'Unknown piece: nope',
    )
  })
})

describe('looks', () => {
  it('builds every look from the available pieces', async () => {
    expect(await service.getLooks()).toHaveLength(132)
  })

  it('removes a piece from looks while it is in the laundry', async () => {
    await service.setAvailability('p1', 'laundry')
    const washing = await service.getLooks()
    expect(washing).toHaveLength(96)
    expect(washing.some((look) => look.id.includes('top:p1|'))).toBe(false)

    await service.setAvailability('p1', 'available')
    expect(await service.getLooks()).toHaveLength(132)
  })

  it('suggests six looks, best first, with reasons', async () => {
    const suggestions = await service.getRecommendedLooks()
    const scores = suggestions.map((look) => look.score)

    expect(suggestions).toHaveLength(6)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
    expect(suggestions[0].reasons[0].text).toBe('Right for the office')
  })

  it('uses the usual occasion and weather when none are given', async () => {
    const usual = await service.getRecommendedLooks()
    const stated = await service.getRecommendedLooks({
      occasion: 'office',
      weather: 'cool',
    })
    expect(usual).toEqual(stated)
  })

  it('changes its suggestions with the occasion', async () => {
    const [office] = await service.getRecommendedLooks({ occasion: 'office' })
    const [weekend] = await service.getRecommendedLooks({
      occasion: 'weekend',
      weather: 'warm',
    })
    expect(office.id).not.toBe(weekend.id)
  })

  it('puts something rainproof first for a wet interview', async () => {
    const [best] = await service.getRecommendedLooks({
      occasion: 'interview',
      weather: 'rain',
    })
    expect(best.slots.layer.name).toBe('Camel trench')
  })

  it('never suggests a colour the person avoids', async () => {
    const all = await service.getRecommendedLooks({ limit: 1000 })
    expect(all.some((look) => look.id.includes('p13'))).toBe(false)

    await service.updatePreferences({ avoidedColors: [] })
    const allowed = await service.getRecommendedLooks({ limit: 1000 })
    expect(allowed.some((look) => look.id.includes('p13'))).toBe(true)
  })

  it('leaves out the look the sample person found too dressy for the office', async () => {
    const office = await service.getRecommendedLooks({ limit: 1000 })
    const interview = await service.getRecommendedLooks({
      occasion: 'interview',
      limit: 1000,
    })
    const getIds = (looks) => looks.map((look) => look.id)

    expect(getIds(office)).not.toContain(REJECTED_FOR_OFFICE)
    expect(getIds(interview)).toContain(REJECTED_FOR_OFFICE)
  })
})

describe('occasions and weather', () => {
  it('lists what a person can choose from', async () => {
    const occasions = await service.getOccasions()
    const weather = await service.getWeatherOptions()
    expect(occasions).toHaveLength(7)
    expect(occasions[0].label).toBe('The office')
    expect(weather.map((option) => option.id)).toEqual([
      'cold',
      'cool',
      'rain',
      'warm',
      'hot',
    ])
  })

  it('refuses an occasion or weather it does not know', async () => {
    await expect(
      service.getRecommendedLooks({ occasion: 'moon' }),
    ).rejects.toThrow('Unknown occasion: moon')
    await expect(
      service.getRecommendedLooks({ weather: 'fog' }),
    ).rejects.toThrow('Unknown weather: fog')
  })
})

describe('preferences', () => {
  it('refuses a style or variety it does not know', async () => {
    await expect(service.updatePreferences({ style: 'loud' })).rejects.toThrow(
      'Unknown style: loud',
    )
    await expect(service.updatePreferences({ variety: 9 })).rejects.toThrow(
      'Unknown variety: 9',
    )
    expect((await service.getPreferences()).style).toBe('relaxed')
  })

  it('changes only the fields it is given', async () => {
    const updated = await service.updatePreferences({ style: 'minimal' })
    expect(updated.style).toBe('minimal')
    expect(updated.avoidedColors).toEqual(['black'])
    expect((await service.getPreferences()).style).toBe('minimal')
  })
})

describe('saved looks', () => {
  it('saves a look once, however often it is asked', async () => {
    await service.saveLook(NEW_LOOK)
    const saved = await service.saveLook(NEW_LOOK)

    expect(saved).toHaveLength(3)
    expect(saved.at(-1)).toEqual({ lookId: NEW_LOOK, savedOn: '2026-12-27' })
  })

  it('removes a saved look', async () => {
    const saved = await service.removeSavedLook(SAVED)
    expect(saved.map((look) => look.lookId)).not.toContain(SAVED)
  })

  it('refuses to save an look that cannot exist', async () => {
    await expect(service.saveLook('top:nope|bottom:p4')).rejects.toThrow(
      'Unknown look',
    )
  })
})

describe('wear history and feedback', () => {
  it('records a worn look with its pieces and the date', async () => {
    const entry = await service.logWear(NEW_LOOK, 'weekend')
    expect(entry).toEqual({
      id: 'w7',
      lookId: NEW_LOOK,
      pieceIds: ['p3', 'p6', 'p10'],
      occasion: 'weekend',
      wornOn: '2026-12-27',
    })
    expect(await service.getWearHistory()).toHaveLength(7)
  })

  it('stops suggesting an look once it is rejected', async () => {
    const [best] = await service.getRecommendedLooks()
    await service.addFeedback({
      lookId: best.id,
      reaction: 'rejected',
      reason: 'notToday',
      occasion: 'office',
      weather: 'cool',
    })

    const next = await service.getRecommendedLooks({ limit: 1000 })
    expect(next.map((look) => look.id)).not.toContain(best.id)
    expect(await service.getFeedback()).toHaveLength(3)
  })

  it('needs a real reaction, and a reason for a rejection', async () => {
    const base = { lookId: NEW_LOOK, occasion: 'office', weather: 'cool' }
    await expect(
      service.addFeedback({ ...base, reaction: 'meh' }),
    ).rejects.toThrow('Unknown reaction: meh')
    await expect(
      service.addFeedback({ ...base, reaction: 'rejected' }),
    ).rejects.toThrow('Unknown reason: null')
  })
})
