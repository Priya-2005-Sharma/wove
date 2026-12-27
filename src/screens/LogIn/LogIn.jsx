import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

function LogIn() {
  return (
    <PlaceholderScreen
      name="Log in"
      title="Welcome back"
      links={[{ to: '/home', label: 'Continue to Home' }]}
    />
  )
}

export default LogIn
