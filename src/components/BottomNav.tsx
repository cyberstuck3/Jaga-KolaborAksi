import { Link } from 'react-router-dom'
import navDonasi from '../assets/bcc/nav-donasi.png'
import navLeaderboard from '../assets/bcc/nav-leaderboard.png'
import navProgress from '../assets/bcc/nav-progress.png'
import { at } from './layout'

export type NavTab = 'leaderboard' | 'donasi' | 'progress'

const TABS: { tab: NavTab; to: string; label: string; area: [number, number, number, number] }[] = [
  { tab: 'leaderboard', to: '/leaderboard', label: 'Leaderboard', area: [0, 752, 140, 100] },
  { tab: 'donasi', to: '/donasi', label: 'Donasi', area: [152, 720, 89, 132] },
  { tab: 'progress', to: '/progress', label: 'Progress Report', area: [253, 752, 140, 100] },
]

const NAV_IMAGE: Record<NavTab, string> = { leaderboard: navLeaderboard, donasi: navDonasi, progress: navProgress }

/** Area ketuk bottom nav Jaga Bumi (Leaderboard · Donasi · Progress Report), untuk frame yang nav-nya ada di latar. */
export function BottomNavLinks({ active }: { active: NavTab }) {
  return (
    <nav aria-label="Menu Jaga Bumi">
      {TABS.map((t) => (
        <Link
          key={t.tab}
          to={t.to}
          replace
          aria-label={t.label}
          aria-current={t.tab === active ? 'page' : undefined}
          style={at(...t.area)}
          className="z-20"
        />
      ))}
    </nav>
  )
}

/** Bottom nav bergambar (dipotong dari frame bcc tiap tab) yang selalu di atas konten yang digulir. */
export function BottomNavBar({ active }: { active: NavTab }) {
  return (
    <>
      <img src={NAV_IMAGE[active]} alt="" style={at(0, 720, 393, 132, { filter: 'drop-shadow(0 -2px 6px rgba(0,0,0,0.15))' })} className="z-10" />
      <BottomNavLinks active={active} />
    </>
  )
}
