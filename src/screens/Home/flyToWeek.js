// Sends a copy of the look to today's frame in "Your week". Only decoration, so
// it does nothing for people who ask for less movement, or if the frame is not
// on the screen.
export function flyToWeek(figure) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const frame = [...document.querySelectorAll('[data-today-frame]')].find(
    isOnScreen,
  )
  if (!frame) return

  const from = figure.getBoundingClientRect()
  const to = frame.getBoundingClientRect()
  const copy = figure.cloneNode(true)
  Object.assign(copy.style, {
    position: 'fixed',
    zIndex: 99,
    top: `${from.top}px`,
    left: `${from.left}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    transformOrigin: '0 0',
    pointerEvents: 'none',
  })
  copy.ariaHidden = 'true'
  document.body.append(copy)

  // The real picture appears in the frame at once: hide it until the copy lands.
  frame.dataset.waiting = ''
  const flight = copy.animate(
    {
      transform: [
        'none',
        `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${
          to.width / from.width
        })`,
      ],
    },
    { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  )
  flight.finished.finally(() => {
    copy.remove()
    delete frame.dataset.waiting
  })
}

function isOnScreen(element) {
  const { width, top, bottom } = element.getBoundingClientRect()
  return width > 0 && top >= 0 && bottom <= innerHeight
}
