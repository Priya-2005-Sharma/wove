import { useEffect, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router'
import { CATEGORIES } from '../../domain/catalog.js'
import * as service from '../../services/wardrobeService.js'
import { forgetPhoto, readPhoto } from './readPhoto.js'

const EMPTY_DRAFT = {
  category: null,
  subcategory: null,
  color: null,
  pattern: 'solid',
  warmth: null,
  name: '',
  photo: null,
}

/*
  The memory and actions of Add clothes.
    step     'pick'       choose a photo or a sample
             'opening'    the photo is being opened
             'problem'    it cannot be used, see problem: { title, text }
             'check'      say what the piece is
             'duplicate'  there is one like it already
    draft    the answers so far, see createPiece
    preview  what the piece would bring, see previewPiece. Null until its kind
             and colour are known
    waiting  how many more photos were chosen
*/
export function useAddClothes() {
  const [step, setStep] = useState('pick')
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [problem, setProblem] = useState(null)
  const [preview, setPreview] = useState(null)
  const [queue, setQueue] = useState([])
  const [samples, setSamples] = useState([])
  const [hasFailed, setHasFailed] = useState(false)
  const opening = useRef(0)
  const isSaving = useRef(false)
  const { say } = useOutletContext()
  const navigate = useNavigate()

  useEffect(() => {
    // Without samples, a photo still works.
    service.getSamples().then(setSamples, () => {})
  }, [])

  useEffect(() => {
    // Set when the answers change before the preview arrives.
    let isIgnored = false
    const isReady = draft.category && draft.color
    const request = isReady ? service.previewPiece(draft) : Promise.resolve(null)
    request.then(
      (loaded) => !isIgnored && setPreview(loaded),
      () => !isIgnored && setPreview(null),
    )
    return () => {
      isIgnored = true
    }
  }, [draft])

  function check(newDraft) {
    setDraft(newDraft)
    setHasFailed(false)
    setStep('check')
  }

  // Opens the first file. The others wait for their turn.
  async function openPhotos(files) {
    const [file, ...others] = files
    if (!file) return
    const request = ++opening.current
    setQueue(others)
    setDraft(EMPTY_DRAFT)
    setStep('opening')
    const result = await readPhoto(file)
    if (request !== opening.current) {
      forgetPhoto(result.photo)
    } else if (result.problem) {
      setProblem(result.problem)
      setStep('problem')
    } else {
      check({ ...EMPTY_DRAFT, photo: result.photo })
    }
  }

  function startAgain() {
    opening.current += 1
    setQueue([])
    setDraft(EMPTY_DRAFT)
    setStep('pick')
  }

  function change(changes) {
    setDraft({ ...draft, ...changes })
  }

  // The first kind in the list is a guess, and shows up as chosen.
  function chooseCategory(category) {
    const [subcategory] = CATEGORIES[category].subcategories
    change({ category, subcategory })
  }

  function goOn() {
    if (queue.length > 0) openPhotos(queue)
    else startAgain()
  }

  function skip() {
    forgetPhoto(draft.photo)
    say(queue.length > 0 ? 'Skipped' : 'Not added')
    goOn()
  }

  // isSure: the person has seen the piece that looks the same
  async function add(isSure = false) {
    if (isSaving.current) return
    isSaving.current = true
    setHasFailed(false)
    try {
      const { duplicate } = await service.previewPiece(draft)
      if (duplicate && !isSure) {
        setStep('duplicate')
        return
      }
      const piece = await service.addPiece(draft)
      say(`${piece.name} added`)
      if (queue.length > 0) openPhotos(queue)
      else navigate('/wardrobe')
    } catch {
      setHasFailed(true)
    } finally {
      isSaving.current = false
    }
  }

  return {
    step,
    draft,
    problem,
    preview,
    samples,
    waiting: queue.length,
    hasFailed,
    actions: {
      openPhotos,
      startAgain,
      goOn,
      pickSample: check,
      change,
      chooseCategory,
      goBack: () => setStep('check'),
      skip,
      add,
    },
  }
}
