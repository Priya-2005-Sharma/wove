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

describe('adding a piece', () => {
  const draft = {
    category: 'top',
    subcategory: 'shirt',
    color: 'blue',
    pattern: 'solid',
    warmth: null,
    name: '',
    photo: null,
  }

  it('puts the piece first and tells the other screens', async () => {
    const listener = vi.fn()
    service.subscribe(listener)
    const piece = await service.addPiece(draft)

    expect(piece).toMatchObject({ id: 'p22', name: 'Blue shirt' })
    expect((await service.getPieces())[0]).toEqual(piece)
    expect(listener).toHaveBeenCalledOnce()
  })

  it('previews without adding, and counts what adding really brings', async () => {
    const preview = await service.previewPiece(draft)
    expect(await service.getPieces()).toHaveLength(21)
    expect(preview.duplicate).toBeNull()
    expect(preview.lookCount).toBeGreaterThan(0)
    expect(preview.examples).toHaveLength(2)

    const { id } = await service.addPiece(draft)
    const looks = await service.getLooks()
    const made = looks.filter((look) => look.slots.top?.id === id)
    expect(preview.lookCount).toBeLessThanOrEqual(made.length)
  })

  it('finds a piece like it, but not one that is put away', async () => {
    const white = await service.previewPiece({ ...draft, color: 'white' })
    expect(white.duplicate.name).toBe('White poplin shirt')
    const green = await service.previewPiece({ ...draft, color: 'green' })
    expect(green.duplicate).toBeNull()
  })

  it('never uses an id twice, so Undo can bring a piece back', async () => {
    const first = await service.addPiece(draft)
    const deleted = await service.deletePiece(first.id)
    const second = await service.addPiece(draft)
    await service.restorePiece(deleted)

    expect(second.id).not.toBe(first.id)
    expect(await service.getPieces()).toHaveLength(23)
  })

  it('adds nothing when an answer is not allowed', async () => {
    await expect(
      service.addPiece({ ...draft, color: 'gold' }),
    ).rejects.toThrow('Unknown colour: gold')
    expect(await service.getPieces()).toHaveLength(21)
  })

  it('has samples that the form can add', async () => {
    for (const sample of await service.getSamples()) {
      await expect(service.previewPiece(sample)).resolves.toBeTruthy()
    }
  })
})

describe('what Piece details needs', () => {
  it('renames a piece', async () => {
    await service.renamePiece('p1', '  Red jumper ')
    expect((await service.getPiece('p1')).name).toBe('Red jumper')
    await expect(service.renamePiece('p1', ' ')).rejects.toThrow('needs a name')
  })

  it('finds looks for the usual day, and none for laundry', async () => {
    const looks = await service.getLooksWithPiece('p1')
    expect(looks).toHaveLength(3)
    expect(looks.every((look) => look.slots.top.id === 'p1')).toBe(true)

    await service.setAvailability('p1', 'laundry')
    expect(await service.getLooksWithPiece('p1')).toEqual([])
  })

  it('deletes a piece with its saved looks, and brings both back', async () => {
    const pieces = await service.getPieces()
    const history = await service.getWearHistory()

    const deleted = await service.deletePiece('p7')
    expect(deleted.savedLooks.map((look) => look.lookId)).toEqual([SAVED])
    expect(await service.getPiece('p7')).toBeNull()
    expect(await service.getSavedLooks()).toHaveLength(1)
    expect(await service.getWearHistory()).toEqual(history)
    expect(await service.getRecommendedLooks()).not.toHaveLength(0)

    await service.restorePiece(deleted)
    // Undoing twice must not add it twice.
    await service.restorePiece(deleted)
    expect(await service.getPieces()).toEqual(pieces)
    expect(await service.getSavedLooks()).toHaveLength(2)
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

describe('profile', () => {
  it('shows the best look for each style, in allowed colours', async () => {
    const { examples, pieceCount, preferences } = await service.getProfile()
    expect(Object.keys(examples)).toEqual(['relaxed', 'tailored', 'minimal'])
    const [best] = await service.getRecommendedLooks({ limit: 1 })
    expect(examples[preferences.style].id).toBe(best.id)
    expect(pieceCount).toBe(21)
  })

  it('tells the other screens about a new preference', async () => {
    const listener = vi.fn()
    service.subscribe(listener)
    await service.updatePreferences({ style: 'tailored' })
    expect(listener).toHaveBeenCalledOnce()
  })

  it('forgets every answer but not what was worn, and can undo it', async () => {
    await service.setComfort('w6', 'cold')
    const history = await service.getWearHistory()
    const feedback = await service.getFeedback()

    const forgotten = await service.forgetAnswers()
    expect(await service.getFeedback()).toEqual([])
    expect(await service.getWearHistory()).toHaveLength(history.length)
    expect((await service.getProfile()).learning).toEqual({
      favorite: null,
      warmthShift: 0,
      canForget: false,
    })

    await service.restoreAnswers(forgotten)
    expect(await service.getFeedback()).toEqual(feedback)
    expect((await service.getWearHistory()).at(-1).comfort).toBe('cold')
  })

  it('exports everything, and hands out a copy', async () => {
    const everything = await service.getEverything()
    expect(Object.keys(everything).sort()).toEqual([
      'feedback',
      'pieces',
      'plans',
      'preferences',
      'savedLooks',
      'wearHistory',
    ])
    everything.pieces.pop()
    expect(await service.getPieces()).toHaveLength(21)
  })

  it('deletes everything about the clothes, and brings the samples back', async () => {
    await service.updatePreferences({ style: 'minimal' })
    await service.deleteAllPieces()
    const { examples, pieceCount, preferences } = await service.getProfile()
    expect(pieceCount).toBe(0)
    expect(Object.values(examples)).toEqual([null, null, null])
    expect(preferences.style).toBe('minimal')
    for (const load of ['getSavedLooks', 'getPlans', 'getWearHistory']) {
      expect(await service[load]()).toEqual([])
    }
    await expect(service.getYourWeek()).resolves.toBeTruthy()

    await service.restoreSamples()
    expect(await service.getPieces()).toHaveLength(21)
    expect(await service.getWearHistory()).toHaveLength(6)
  })
})

describe('landing page', () => {
  it('always shows the samples, whatever the person has', async () => {
    const before = await service.getDemo()
    await service.deleteAllPieces()
    expect(await service.getDemo()).toEqual(before)
    expect(before.pieces.shirt.name).toBe('White poplin shirt')
    expect(before.trips.map(({ nights }) => nights)).toEqual([2, 4, 6])
    for (const { pieces } of before.trips) {
      expect(new Set(pieces.map(({ id }) => id)).size).toBe(pieces.length)
    }
  })
})

describe('setup', () => {
  const answers = {
    occasions: ['date', 'office'],
    style: 'tailored',
    avoidedColors: ['olive'],
    weather: 'warm',
    pieceIds: ['p2', 'p4', 'p9'],
  }

  it('offers an example look for every occasion and style', async () => {
    const { occasions, styles, pieces } = await service.getSetup()
    expect(occasions).toHaveLength(7)
    expect(styles).toHaveLength(3)
    for (const { look } of [...occasions, ...styles]) {
      expect(look).not.toBeNull()
    }
    expect(pieces).toHaveLength(6)
  })

  it('starts a new wardrobe with the answers', async () => {
    expect(await service.finishSetup(answers)).toBe(1)
    expect(await service.getPieces()).toHaveLength(3)
    expect(await service.getPreferences()).toMatchObject({
      preferredOccasions: ['date', 'office'],
      preferredColors: [],
      avoidedColors: ['olive'],
      usualWeather: 'warm',
      style: 'tailored',
    })
    for (const load of ['getSavedLooks', 'getPlans', 'getWearHistory']) {
      expect(await service[load]()).toEqual([])
    }
    await expect(service.getYourWeek()).resolves.toBeTruthy()
  })

  it('finds a first look for every occasion, weather and style', async () => {
    const { occasions, styles, weatherOptions } = await service.getSetup()
    for (const { id: occasion } of occasions) {
      for (const { id: weather } of weatherOptions) {
        for (const { id: style } of styles) {
          const chosen = { ...answers, occasions: [occasion], weather, style }
          await service.finishSetup(chosen)
          const looks = await service.getRecommendedLooks()
          expect(looks, `${occasion}, ${weather}, ${style}`).toHaveLength(1)
        }
      }
    }
  })

  it('counts no look in a colour that is never worn', async () => {
    const avoidedColors = ['white']
    expect(await service.finishSetup({ ...answers, avoidedColors })).toBe(0)
  })

  it('can start empty, but not without an occasion', async () => {
    await expect(
      service.finishSetup({ ...answers, occasions: [] }),
    ).rejects.toThrow('occasion')
    expect(await service.getPieces()).toHaveLength(21)
    expect(await service.finishSetup({ ...answers, pieceIds: [] })).toBe(0)
    expect(await service.getPieces()).toEqual([])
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
      comfort: null,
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

describe('what Home needs', () => {
  const BEST = 'top:p1|bottom:p4|layer:-|shoes:p9'
  const office = { occasion: 'office', weather: 'cool' }

  it('swaps one piece for the chosen occasion and weather', async () => {
    const swapped = await service.swapPiece(BEST, 'shoes', office)
    expect(swapped.id).toBe('top:p1|bottom:p4|layer:-|shoes:p10')
    expect(swapped.reasons[0].text).toContain('the office')
  })

  it('counts the days since each piece was worn', async () => {
    const days = await service.getDaysSinceWornByPiece()
    expect(days).toMatchObject({ p1: 3, p3: 1, p5: 41 })
    expect(days).not.toHaveProperty('p12')
  })

  it('counts how often each piece was worn', async () => {
    const times = await service.getTimesWornByPiece()
    expect(times).toMatchObject({ p2: 3, p9: 4, p3: 1 })
    expect(times).not.toHaveProperty('p12')
  })

  it('logs what is worn today, and can take it back', async () => {
    expect(await service.getWornToday()).toBeNull()
    const entry = await service.logWear(BEST, 'office')
    expect((await service.getWornToday()).lookId).toBe(BEST)
    expect((await service.getDaysSinceWornByPiece()).p1).toBe(0)

    await service.removeWear(entry.id)
    expect(await service.getWornToday()).toBeNull()
    expect((await service.getDaysSinceWornByPiece()).p1).toBe(3)
  })

  it('logs the bag that was worn with a look', async () => {
    await service.logWear(BEST, 'office', ['p11'])
    expect((await service.getDaysSinceWornByPiece()).p11).toBe(0)
    await expect(service.logWear(BEST, 'office', ['nope'])).rejects.toThrow(
      'Unknown piece: nope',
    )
  })

  it('never gives two entries the same id after one is removed', async () => {
    const first = await service.logWear(BEST, 'office')
    const second = await service.logWear(SAVED, 'office')
    await service.removeWear(first.id)
    const third = await service.logWear(BEST, 'office')
    expect(third.id).not.toBe(second.id)
  })

  it('brings a rejected look back when the feedback is removed', async () => {
    const getIds = async () =>
      (await service.getRecommendedLooks(office)).map((look) => look.id)
    const before = await getIds()
    const entry = await service.addFeedback({
      lookId: BEST,
      reaction: 'rejected',
      reason: 'notToday',
      ...office,
    })
    expect(await getIds()).not.toContain(BEST)
    await service.removeFeedback(entry.id)
    expect(await getIds()).toEqual(before)
  })

  it('says which pieces are missing', async () => {
    expect(await service.getMissingPieces()).toEqual([])
    for (const id of ['p9', 'p10', 'p13']) {
      await service.setAvailability(id, 'laundry')
    }
    expect(await service.getMissingPieces()).toEqual(['shoes'])
  })
})

describe('getLookContext', () => {
  it('gives the usual day, or the one asked for', async () => {
    const usual = await service.getLookContext()
    expect(usual).toMatchObject({ today: '2026-12-27' })
    expect(usual.occasion.id).toBeTruthy()

    const asked = await service.getLookContext({
      occasion: 'interview',
      weather: 'rain',
    })
    expect(asked.occasion.id).toBe('interview')
    expect(asked.weather.id).toBe('rain')
  })

  it('refuses an occasion that does not exist', async () => {
    await expect(
      service.getLookContext({ occasion: 'nope' }),
    ).rejects.toThrow()
  })
})

describe('browseLooks', () => {
  it('gives the looks for a list or an occasion', async () => {
    const saved = await service.browseLooks('saved')
    expect(saved[0].id).toBe('top:p1|bottom:p6|layer:-|shoes:p10')
    expect(saved[1].id).toBe(SAVED)

    for (const filter of ['all', 'forgotten', 'interview']) {
      expect(await service.browseLooks(filter)).not.toHaveLength(0)
    }
  })

  it('refuses a filter that does not exist', async () => {
    await expect(service.browseLooks('nope')).rejects.toThrow()
  })
})

describe('plans', () => {
  it('starts with sample plans for the coming days', async () => {
    const plans = await service.getPlans()
    expect(plans.map((plan) => plan.date)).toEqual(['2026-12-30', '2027-01-01'])
  })

  it('replaces all plans, and hands out copies', async () => {
    const plans = [{ date: '2026-12-29', lookId: SAVED, occasion: null }]
    await service.savePlans(plans)
    plans[0].lookId = null
    expect((await service.getPlans())[0].lookId).toBe(SAVED)
  })

  it('refuses a wrong date or occasion', async () => {
    const plan = { date: '2026-12-29', lookId: SAVED, occasion: null }
    await expect(
      service.savePlans([{ ...plan, date: 'soon' }]),
    ).rejects.toThrow('Not a date')
    await expect(
      service.savePlans([{ ...plan, occasion: 'nope' }]),
    ).rejects.toThrow('Unknown occasion')
    expect(await service.getPlans()).toHaveLength(2)
  })
})

describe('your week', () => {
  it('shows what was worn, and suggests tomorrow once a look is worn', async () => {
    const before = await service.getYourWeek()
    expect(before.days.map(({ look }) => Boolean(look))).toEqual([
      true, false, true, true, false, true, false,
    ])
    expect(before.forgotten).toMatchObject({
      piece: { name: 'Burgundy pleated skirt' },
      days: 41,
      date: '2026-12-28',
    })
    expect(before.tomorrow).toBeNull()

    await service.toggleWornToday(NEW_LOOK, 'weekend', [])
    const after = await service.getYourWeek()
    expect(after.days.at(-1).look.id).toBe(NEW_LOOK)
    expect(after.tomorrow.date).toBe('2026-12-28')
  })

  it('remembers how a look felt, and can take it back', async () => {
    const { id } = await service.logWear(NEW_LOOK, 'weekend')
    expect((await service.setComfort(id, 'cold')).comfort).toBe('cold')
    expect((await service.getWornToday()).comfort).toBe('cold')
    expect((await service.setComfort(id, null)).comfort).toBeNull()
    await expect(service.setComfort(id, 'meh')).rejects.toThrow(
      'Unknown comfort',
    )
  })

  it('gives one look with its reasons, or null when a piece is gone', async () => {
    const look = await service.getLook(SAVED)
    expect(look.reasons.length).toBeGreaterThan(0)
    expect(look.extras).toBeDefined()
    await service.deletePiece('p2')
    expect(await service.getLook(SAVED)).toBeNull()
  })

  it('tells listeners about changes until they stop listening', async () => {
    const listener = vi.fn()
    const unsubscribe = service.subscribe(listener)
    await service.savePlans([])
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    await service.renamePiece('p1', 'Red jumper')
    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe('toggleWornToday', () => {
  it('wears one look a day, and takes it off again', async () => {
    const countBefore = (await service.getWearHistory()).length

    await service.toggleWornToday(SAVED, 'office', ['p11'])
    const second = await service.toggleWornToday(NEW_LOOK, 'weekend', [])
    expect(second.lookId).toBe(NEW_LOOK)
    expect(await service.getWornToday()).toEqual(second)
    expect(await service.getWearHistory()).toHaveLength(countBefore + 1)

    expect(await service.toggleWornToday(NEW_LOOK, 'weekend', [])).toBeNull()
    expect(await service.getWearHistory()).toHaveLength(countBefore)
  })
})

describe('what Insights needs', () => {
  it('works out the sample wardrobe from its wear history', async () => {
    const insights = await service.getInsights()
    const [first] = insights.wears

    // Archived pieces are left out, so 20 of the 21.
    expect(insights.wears).toHaveLength(20)
    expect(first).toMatchObject({ piece: { id: 'p9' }, times: 4 })
    expect(insights.pairings).toHaveLength(11)
    expect(insights.pairings.filter(({ isWorn }) => isWorn)).toHaveLength(5)
    expect(insights.untouched).toMatchObject({ piece: { id: 'p5' }, days: 41 })
    expect(insights.addition.lookCount).toBeGreaterThan(0)
    expect(insights.missing).toEqual([])
  })

  it('follows what is worn', async () => {
    const getTimes = async () =>
      (await service.getInsights()).wears.find(({ piece }) => piece.id === 'p3')
        .times
    expect(await getTimes()).toBe(1)
    await service.logWear(NEW_LOOK, 'weekend')
    expect(await getTimes()).toBe(2)
  })
})
