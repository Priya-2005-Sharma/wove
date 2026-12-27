import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

// The design has no visible heading here, so the outfit gets the space.
function Studio() {
  return (
    <PlaceholderScreen
      name="Look Studio"
      hideTitle
      links={[{ to: '/studio/looks', label: 'Every look' }]}
    />
  )
}

export default Studio
