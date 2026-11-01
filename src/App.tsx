import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import BerandaScreen from './screens/BerandaScreen'
import DemoMenuScreen from './screens/DemoMenuScreen'
import { DemoGabungTim, DemoRekap, WithDemoMenu } from './screens/DemoRoutes'
import DonasiHomeScreen from './screens/DonasiHomeScreen'
import DonasiMandiriScreen from './screens/DonasiMandiriScreen'
import DonasiTimScreen from './screens/DonasiTimScreen'
import GabungTimScreen from './screens/GabungTimScreen'
import LeaderboardScreen from './screens/LeaderboardScreen'
import NotifikasiScreen from './screens/NotifikasiScreen'
import PlaceholderScreen from './screens/PlaceholderScreen'
import ProgressReportScreen from './screens/ProgressReportScreen'
import RekapAksikuScreen from './screens/RekapAksikuScreen'

const router = createBrowserRouter([
  // Menu Demo untuk juri (bukan bagian produk).
  { path: '/', element: <DemoMenuScreen /> },
  { path: '/beranda', element: <WithDemoMenu><BerandaScreen /></WithDemoMenu> },
  { path: '/gabung-tim', element: <WithDemoMenu><DemoGabungTim /></WithDemoMenu> },
  { path: '/rekap', element: <WithDemoMenu><DemoRekap /></WithDemoMenu> },
  { path: '/leaderboard/:tab?', element: <WithDemoMenu><LeaderboardScreen /></WithDemoMenu> },
  { path: '/donasi', element: <WithDemoMenu><DonasiHomeScreen /></WithDemoMenu> },
  { path: '/donasi/mandiri', element: <WithDemoMenu><DonasiMandiriScreen /></WithDemoMenu> },
  { path: '/donasi/tim', element: <WithDemoMenu><DonasiTimScreen /></WithDemoMenu> },
  { path: '/progress', element: <WithDemoMenu><ProgressReportScreen /></WithDemoMenu> },
  { path: '/notif/:kind', element: <WithDemoMenu><NotifikasiScreen /></WithDemoMenu> },

  // Rute produk (deep link & navigasi dalam-app).
  { path: '/jaga-bumi', element: <Navigate to="/donasi" replace /> },
  { path: '/tim/gabung/:teamId', element: <GabungTimScreen /> },
  { path: '/tim/:teamId', element: <PlaceholderScreen title="Halaman Tim" file="halaman-tim.png" /> },
  { path: '/donasi-saya', element: <Navigate to="/progress" replace /> },
  { path: '/rekap/:missionId', element: <RekapAksikuScreen /> },
  { path: '*', element: <PlaceholderScreen title="Halaman tidak ditemukan" file="404.png" /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
