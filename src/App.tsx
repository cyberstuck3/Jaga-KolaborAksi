import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import BerandaScreen from './screens/BerandaScreen'
import GabungTimScreen from './screens/GabungTimScreen'
import LeaderboardScreen from './screens/LeaderboardScreen'
import PlaceholderScreen from './screens/PlaceholderScreen'
import RekapAksikuScreen from './screens/RekapAksikuScreen'

const router = createBrowserRouter([
  { path: '/', element: <BerandaScreen /> },
  { path: '/jaga-bumi', element: <PlaceholderScreen title="Modal Donasi" file="modal-donasi.png" /> },
  { path: '/tim/gabung/:teamId', element: <GabungTimScreen /> },
  { path: '/tim/:teamId', element: <PlaceholderScreen title="Halaman Tim" file="halaman-tim.png" /> },
  { path: '/leaderboard/:tab?', element: <LeaderboardScreen /> },
  { path: '/donasi-saya', element: <PlaceholderScreen title="Donasi Saya" file="donasi-saya.png" /> },
  { path: '/rekap/:missionId', element: <RekapAksikuScreen /> },
  { path: '*', element: <PlaceholderScreen title="Halaman tidak ditemukan" file="404.png" /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
