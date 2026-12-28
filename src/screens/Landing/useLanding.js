import { useEffect, useRef, useState } from 'react'
import * as service from '../../services/wardrobeService.js'
import * as rules from './demo.js'

/*
  The landing page's memory. The hero, the builder, the week and the finds all
  show the same example wardrobe, so a change in one shows in the others.
  demo: null while loading, then see getDemo in the service
*/
export function useLanding() {
  const [demo, setDemo] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [state, setState] = useState(rules.firstState)
  const builderRef = useRef(null)

  useEffect(() => {
    service.getDemo().then(setDemo, () => setHasFailed(true))
  }, [])

  function openBuilder() {
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
    builderRef.current.focus({ preventScroll: true })
    builderRef.current.closest('section').scrollIntoView({
      behavior: isStill ? 'auto' : 'smooth',
    })
  }

  return {
    demo,
    hasFailed,
    state,
    builderRef,
    actions: {
      openBuilder,
      wear: (look) => setState((now) => rules.wear(now, look)),
      moveBy: (step) => setState((now) => rules.moveBy(now, step)),
      toggleSaved: () => setState(rules.toggleSaved),
      toggleCompare: () => setState(rules.toggleCompare),
      toggleBlazer: () => setState(rules.toggleBlazer),
      planDay: (...args) => setState((now) => rules.planDay(now, ...args)),
      swapDay: (day) => setState((now) => rules.swapDay(now, day)),
    },
  }
}
