import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import Toast from '../../components/ui/Toast.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import Learning from './Learning.jsx'
import Privacy from './Privacy.jsx'
import styles from './Profile.module.css'
import Taste from './Taste.jsx'
import { useProfile } from './useProfile.js'

function Profile() {
  usePageTitle('Profile')
  const { profile, hasFailed, toast, closeToast, actions } = useProfile()

  return (
    <>
      <ScreenHeader title="Profile" />
      {hasFailed && (
        <p role="alert">Your profile could not load. Please reload the page.</p>
      )}
      {!profile && !hasFailed && (
        <p className={styles.quiet} role="status">
          Opening your profile…
        </p>
      )}
      {profile && <ProfileContent profile={profile} actions={actions} />}
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}

// Everything under the title.
export function ProfileContent({ profile, actions }) {
  const { preferences, examples, learning, pieceCount } = profile
  return (
    <div className={styles.profile}>
      <Taste preferences={preferences} examples={examples} actions={actions} />
      <Learning
        isOn={preferences.learnFromFeedback}
        learning={learning}
        actions={actions}
      />
      <Privacy pieceCount={pieceCount} actions={actions} />
    </div>
  )
}

export default Profile
