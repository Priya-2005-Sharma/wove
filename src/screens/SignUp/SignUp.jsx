import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

function SignUp() {
  return (
    <PlaceholderScreen
      name="Sign up"
      title="Create your account"
      links={[{ to: '/setup', label: 'Continue to setup' }]}
    />
  )
}

export default SignUp
