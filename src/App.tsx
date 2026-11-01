import { useEffect, useRef } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation, useNavigate, useParams } from 'react-router-dom'
import BerandaScreen from './screens/BerandaScreen'
import DemoMenuScreen from './screens/DemoMenuScreen'
import { DemoGabungTim, DemoRekap, WithDemoMenu } from './screens/DemoRoutes'
import DonasiHomeScreen from './screens/DonasiHomeScreen'
import DonasiMandiriScreen from './screens/DonasiMandiriScreen'
import DonasiTimScreen from './screens/DonasiTimScreen'
import GabungTimScreen from './screens/GabungTimScreen'
import LiveDemoScreen from './screens/LiveDemoScreen'
import LeaderboardScreen from './screens/LeaderboardScreen'
import NotifikasiScreen from './screens/NotifikasiScreen'
import PlaceholderScreen from './screens/PlaceholderScreen'
import ProgressReportScreen from './screens/ProgressReportScreen'
import RekapAksikuScreen from './screens/RekapAksikuScreen'
import { useTour } from './tour/store'
import { TourPanel } from './tour/TourPanel'

/** Layout semua layar + panel Live Demo (bila aktif). */
function Root() {
  const touring = useTour((s) => s.active)
  const { pathname } = useLocation()
  return (
    <>
      <Outlet />
      {/* Ruang gulir agar sheet Live Demo di HP tidak menutupi bagian bawah layar. */}
      {touring && pathname !== '/' && !pathname.startsWith('/live-demo') && <div aria-hidden className="h-52 bg-[#1a1a1a] min-[1120px]:hidden" />}
      <TourPanel />
    </>
  )
}

/** `/live-demo/:program/:mode`: tautan langsung ke satu skenario Live Demo. */
function StartLiveDemo() {
  const navigate = useNavigate()
  const { program, mode } = useParams()
  const start = useTour((s) => s.start)
  const started = useRef(false)
  const valid = (program === 'bumi' || program === 'senyuman') && (mode === 'mandiri' || mode === 'tim')
  useEffect(() => {
    if (started.current || !valid) return
    started.current = true
    start({ program, mode }, (to) => navigate(to, { replace: true }))
  }, [navigate, start, program, mode, valid])
  return valid ? null : <Navigate to="/live-demo" replace />
}

const routes = [
  // Menu Demo & Live Demo (bukan bagian produk).
  { path: '/', element: <DemoMenuScreen /> },
  { path: '/live-demo', element: <LiveDemoScreen /> },
  { path: '/live-demo/:program/:mode', element: <StartLiveDemo /> },
  { path: '/tur', element: <Navigate to="/live-demo" replace /> },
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
]

const router = createBrowserRouter([{ element: <Root />, children: routes }])

export default function App() {
  return <RouterProvider router={router} />
}
