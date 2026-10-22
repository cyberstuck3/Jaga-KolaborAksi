import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import BerandaScreen from './screens/BerandaScreen'
import DemoMenuScreen from './screens/DemoMenuScreen'
import { DemoGabungTim, DemoRekap, WithDemoMenu } from './screens/DemoRoutes'
import GabungTimScreen from './screens/GabungTimScreen'
import LeaderboardScreen from './screens/LeaderboardScreen'
import PlaceholderScreen from './screens/PlaceholderScreen'
import RekapAksikuScreen from './screens/RekapAksikuScreen'

const router = createBrowserRouter([
  // Menu Demo untuk juri (bukan bagian produk).
  { path: '/', element: <DemoMenuScreen /> },
  { path: '/beranda', element: <WithDemoMenu><BerandaScreen /></WithDemoMenu> },
  { path: '/gabung-tim', element: <WithDemoMenu><DemoGabungTim /></WithDemoMenu> },
  { path: '/rekap', element: <WithDemoMenu><DemoRekap /></WithDemoMenu> },
  { path: '/leaderboard/:tab?', element: <WithDemoMenu><LeaderboardScreen /></WithDemoMenu> },

  // Rute produk (deep link & navigasi dalam-app).
  { path: '/jaga-bumi', element: <PlaceholderScreen title="Modal Donasi" file="modal-donasi.png" /> },
  { path: '/tim/gabung/:teamId', element: <GabungTimScreen /> },
  { path: '/tim/:teamId', element: <PlaceholderScreen title="Halaman Tim" file="halaman-tim.png" /> },
  { path: '/donasi-saya', element: <PlaceholderScreen title="Donasi Saya" file="donasi-saya.png" /> },
  { path: '/rekap/:missionId', element: <RekapAksikuScreen /> },
  { path: '*', element: <PlaceholderScreen title="Halaman tidak ditemukan" file="404.png" /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
