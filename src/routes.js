import AppShell from './components/layout/AppShell.jsx'
import EntryLayout from './components/layout/EntryLayout.jsx'
import AddClothes from './screens/AddClothes/AddClothes.jsx'
import Calendar from './screens/Calendar/Calendar.jsx'
import Home from './screens/Home/Home.jsx'
import Insights from './screens/Insights/Insights.jsx'
import Landing from './screens/Landing/Landing.jsx'
import LogIn from './screens/LogIn/LogIn.jsx'
import Looks from './screens/Looks/Looks.jsx'
import NotFound from './screens/NotFound/NotFound.jsx'
import PieceDetails from './screens/PieceDetails/PieceDetails.jsx'
import Profile from './screens/Profile/Profile.jsx'
import Setup from './screens/Setup/Setup.jsx'
import SignUp from './screens/SignUp/SignUp.jsx'
import Studio from './screens/Studio/Studio.jsx'
import Wardrobe from './screens/Wardrobe/Wardrobe.jsx'

/*
  Every address in the app. The two groups have no path of their own:
  they only wrap their children in a shared layout.
*/
export const routes = [
  {
    // Before the app: logo header, no navigation
    Component: EntryLayout,
    children: [
      { path: '/', Component: Landing },
      { path: '/signup', Component: SignUp },
      { path: '/login', Component: LogIn },
      { path: '/setup', Component: Setup },
      // "*" matches any address that nothing else matched
      { path: '*', Component: NotFound },
    ],
  },
  {
    // Inside the app: sidebar or bottom bar
    Component: AppShell,
    children: [
      { path: '/home', Component: Home },
      { path: '/wardrobe', Component: Wardrobe },
      { path: '/wardrobe/insights', Component: Insights },
      { path: '/wardrobe/add', Component: AddClothes },
      // ":pieceId" is a placeholder for any value, such as /wardrobe/p1
      { path: '/wardrobe/:pieceId', Component: PieceDetails },
      { path: '/studio', Component: Studio },
      { path: '/studio/looks', Component: Looks },
      { path: '/calendar', Component: Calendar },
      { path: '/profile', Component: Profile },
    ],
  },
]
