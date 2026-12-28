import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import KeepsDialog from '../../components/layout/KeepsDialog.jsx'
import Button from '../../components/ui/Button.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { getDemo } from '../../services/wardrobeService.js'
import AccountForm from './AccountForm.jsx'
import styles from './AccountScreen.module.css'

// The order decides where each piece lies. See AccountScreen.module.css.
const ON_TABLE = ['sweater', 'shirt', 'trousers', 'skirt', 'trench']

const NO_GOOGLE = 'Not connected in this prototype. Use any email instead.'
const NO_EMAIL =
  'A prototype can’t send email. Any 8 characters will let you in.'

/*
  Sign up and Log in look the same, apart from a few words.

  THE LOOK ONLY: there are no accounts yet. What is typed stays in the form,
  is never sent or saved, and is gone when the screen closes.

  isNew:  true for Sign up, false for Log in
  onDone: runs when the form is filled in well
*/
function AccountScreen({ isNew, onDone }) {
  usePageTitle(isNew ? 'Sign up' : 'Log in')
  const [pieces, setPieces] = useState(null)
  const [note, setNote] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    // The clothes are only decoration, so the form works without them too.
    getDemo().then(
      (demo) => setPieces(ON_TABLE.map((name) => demo.pieces[name])),
      () => {},
    )
  }, [])

  return (
    <div className={styles.account}>
      <div>
        <h1 className={styles.title} tabIndex={-1}>
          {isNew ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className={styles.prototype}>
          Prototype: there are no accounts yet. Please don’t use a real
          password.
        </p>
        <AccountForm
          submitLabel={isNew ? 'Create account' : 'Log in'}
          onDone={onDone}
        />
        <p className={styles.or}>or</p>
        <Button
          className={styles.google}
          onClick={() => setNote(NO_GOOGLE)}
        >
          Continue with Google
        </Button>
        <p className={styles.note} role="status">
          {note}
        </p>
        <div className={styles.links}>
          <Link to={isNew ? '/login' : '/signup'}>
            {isNew ? 'I have an account' : 'Create an account'}
          </Link>
          {isNew ? (
            <button type="button" onClick={() => setIsOpen(true)}>
              What Wove keeps
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setNote(NO_EMAIL)}
            >
              Forgot password?
            </button>
          )}
        </div>
      </div>

      <div className={styles.side}>
        <Lightbox>
          <div className={styles.table} aria-hidden="true">
            {pieces?.map((piece) => (
              <span key={piece.id}>
                <GarmentImage piece={piece} isDecorative />
              </span>
            ))}
          </div>
        </Lightbox>
        {pieces && <PlaceholderNote pieces={pieces} />}
      </div>

      {isOpen && <KeepsDialog onClose={() => setIsOpen(false)} />}
    </div>
  )
}

export default AccountScreen
