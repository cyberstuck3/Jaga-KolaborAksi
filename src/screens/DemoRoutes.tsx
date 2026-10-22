import { useEffect, type ReactNode } from 'react'
import { DemoMenuButton } from '../components/DemoMenuButton'
import { useDemoTargets, useSession } from '../store'
import GabungTimScreen from './GabungTimScreen'
import PlaceholderScreen from './PlaceholderScreen'
import RekapAksikuScreen from './RekapAksikuScreen'

/** Layar demo + tombol mengambang "Menu Demo". */
export function WithDemoMenu({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <DemoMenuButton />
    </>
  )
}

function useTargets() {
  const userId = useSession((s) => s.userId)
  const { targets, status, load } = useDemoTargets()
  useEffect(() => {
    void load(userId)
  }, [load, userId])
  return { targets, status, userId }
}

/** `/gabung-tim`: undangan tim pertama yang bisa digabung akun demo aktif. */
export function DemoGabungTim() {
  const { targets, status, userId } = useTargets()
  if (targets?.invite) return <GabungTimScreen inviteCode={targets.invite.code} />
  return (
    <PlaceholderScreen
      title="Gabung Tim"
      message={status === 'ready' ? `Akun ${userId} tidak punya undangan tim yang bisa digabung.` : status === 'error' ? 'Gagal memuat data.' : 'Memuat…'}
    />
  )
}

/** `/rekap`: misi tercapai milik akun demo aktif. */
export function DemoRekap() {
  const { targets, status, userId } = useTargets()
  if (targets?.rekapMissionId) return <RekapAksikuScreen missionId={targets.rekapMissionId} />
  return (
    <PlaceholderScreen
      title="Rekap Aksiku"
      message={status === 'ready' ? `Akun ${userId} belum punya misi tim yang tercapai.` : status === 'error' ? 'Gagal memuat data.' : 'Memuat…'}
    />
  )
}
