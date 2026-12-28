import { useEffect, useRef } from 'react'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import ColorDot from '../../components/wardrobe/ColorDot.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PencilRing from '../../components/wardrobe/PencilRing.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import { COLORS } from '../../domain/catalog.js'
import { getLookPieces } from '../../domain/outfit/look.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import styles from './Setup.module.css'
import { rulesOutAll, STEPS, toggle, useSetup } from './useSetup.js'

const TITLES = [
  'Where do you go?',
  'What feels like you?',
  'Any colour you’d never wear?',
  'What’s the weather like?',
  'Lay down your first pieces',
]
const LAST = STEPS.length - 1

// The eight colours of the design, in its order for Setup.
const SHOWN_COLORS = [
  'white',
  'cream',
  'camel',
  'burgundy',
  'navy',
  'denim',
  'olive',
  'black',
]

// Five questions, one at a time. The answers start a new wardrobe.
function Setup() {
  usePageTitle('Setup')
  const state = useSetup()
  const { step } = state

  // The next question is not a new screen, so its heading needs focus by hand.
  const lastStep = useRef(step)
  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    document.querySelector('#main h1').focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])

  return <SetupContent {...state} />
}

export function SetupContent({
  setup,
  answers,
  step,
  need,
  showNeed,
  error,
  actions,
}) {
  return (
    <div className={styles.setup}>
      <nav className={styles.progress} aria-label="Setup">
        {STEPS.map((name, index) => (
          <button
            key={name}
            type="button"
            className={index <= step ? styles.reached : undefined}
            aria-current={index === step ? 'step' : undefined}
            onClick={() => actions.goTo(index)}
          >
            {name}
          </button>
        ))}
      </nav>
      <h1 tabIndex={-1}>{TITLES[step]}</h1>

      {error && <p role="alert">{error}</p>}
      {!setup && !error && <p role="status">Loading…</p>}
      {setup && (
        <>
          <Question
            setup={setup}
            answers={answers}
            step={step}
            actions={actions}
          />
          <div className={styles.actions}>
            <Button
              variant="primary"
              aria-disabled={Boolean(need)}
              onClick={actions.next}
            >
              {step === LAST ? 'See my first look' : 'Next'}
            </Button>
            {step > 0 && step < LAST && (
              <Button onClick={actions.next}>Skip</Button>
            )}
            {step > 0 && (
              <Button
                className={styles.back}
                onClick={() => actions.goTo(step - 1)}
              >
                Back
              </Button>
            )}
            <span className={styles.hint} role="status">
              {getHint({ setup, answers, step, need, showNeed })}
            </span>
          </div>
        </>
      )}
    </div>
  )
}

function getHint({ setup, answers, step, need, showNeed }) {
  if (need && showNeed) return need
  if (step === 2 && rulesOutAll(setup.pieces, answers.avoidedColors)) {
    return 'That rules out every look in the first pieces. Wove will keep it in mind.'
  }
  if (step === LAST && answers.pieceIds.length > 0) {
    return `${answers.pieceIds.length} of ${setup.pieces.length}`
  }
  return ''
}

function Question({ setup, answers, step, actions }) {
  const { occasions, style, avoidedColors, weather, pieceIds } = answers
  const { answer } = actions

  if (step === 0) {
    return (
      <LookCards
        className={styles.places}
        name="Places"
        options={setup.occasions}
        isChosen={(id) => occasions.includes(id)}
        onPress={(id) => answer({ occasions: toggle(occasions, id) })}
      />
    )
  }

  if (step === 1) {
    return (
      <LookCards
        className={styles.feel}
        name="Style"
        options={setup.styles}
        isChosen={(id) => id === style}
        onPress={(id) => answer({ style: id })}
      />
    )
  }

  if (step === 2) {
    return (
      <div className={styles.colors} role="group" aria-label="Never wear">
        {SHOWN_COLORS.map((color) => {
          const isAvoided = avoidedColors.includes(color)
          return (
            <button
              key={color}
              type="button"
              aria-pressed={isAvoided}
              onClick={() =>
                answer({ avoidedColors: toggle(avoidedColors, color) })
              }
            >
              <ColorDot color={color} taste={isAvoided ? 'never' : 'fine'} />
              {COLORS[color].label}
            </button>
          )
        })}
      </div>
    )
  }

  if (step === 3) {
    return (
      <>
        <div className={styles.weather} role="group" aria-label="Weather">
          {setup.weatherOptions.map(({ id, label, temperature }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === weather}
              onClick={() => answer({ weather: id })}
            >
              <Icon name={id} />
              {label}, {temperature}°
            </button>
          ))}
        </div>
        <p className={styles.quiet}>
          Change it any day. Wove doesn’t ask for your location.
        </p>
      </>
    )
  }

  return (
    <>
      <div className={styles.cards} role="group" aria-label="First pieces">
        <Lightbox className={styles.pieces}>
          {setup.pieces.map((piece) => (
            <Card
              key={piece.id}
              label={piece.name}
              isChosen={pieceIds.includes(piece.id)}
              onPress={() => answer({ pieceIds: toggle(pieceIds, piece.id) })}
            >
              <GarmentImage piece={piece} isDecorative />
            </Card>
          ))}
        </Lightbox>
        <PlaceholderNote pieces={setup.pieces} />
      </div>
      <button
        type="button"
        className={styles.ownPhotos}
        onClick={actions.useOwnPhotos}
      >
        <Icon name="camera" />
        <span>Use my own photos instead</span>
      </button>
    </>
  )
}

function LookCards({ className, name, options, isChosen, onPress }) {
  return (
    <div className={styles.cards} role="group" aria-label={name}>
      <Lightbox className={className}>
        {options.map(({ id, label, look }) => (
          <Card
            key={id}
            label={label}
            isChosen={isChosen(id)}
            onPress={() => onPress(id)}
          >
            <OutfitFigure look={look} isDecorative />
          </Card>
        ))}
      </Lightbox>
      <PlaceholderNote
        pieces={options.flatMap(({ look }) => getLookPieces(look))}
      />
    </div>
  )
}

function Card({ label, isChosen, onPress, children }) {
  return (
    <button
      type="button"
      className={styles.card}
      aria-pressed={isChosen}
      onClick={onPress}
    >
      <span className={styles.picture} aria-hidden="true">
        {children}
      </span>
      <span className={styles.label}>{label}</span>
      {isChosen && <PencilRing className={styles.ring} />}
    </button>
  )
}

export default Setup
