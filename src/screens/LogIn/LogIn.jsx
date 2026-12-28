import { useNavigate } from 'react-router'
import AccountScreen from '../Account/AccountScreen.jsx'

// The look of logging in. It checks no account, and goes on to Home.
function LogIn() {
  const navigate = useNavigate()
  return <AccountScreen isNew={false} onDone={() => navigate('/home')} />
}

export default LogIn
