import { useNavigate } from 'react-router'
import AccountScreen from '../Account/AccountScreen.jsx'

// The look of signing up. It makes no account, and goes on to Setup.
function SignUp() {
  const navigate = useNavigate()
  return <AccountScreen isNew onDone={() => navigate('/setup')} />
}

export default SignUp
