import { useEffect, useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { api, hasBackend, type MissionDetail } from '../api'
import heroBumiIndividu from '../assets/bcc/hero-bumi-individu.webp'
import heroBumiTim from '../assets/bcc/hero-bumi-tim.webp'
import heroSenyumIndividu from '../assets/bcc/hero-senyum-individu.webp'
import heroSenyumTim from '../assets/bcc/hero-senyum-tim.webp'
import notifDonasi from '../assets/bcc/notif-donasi.webp'
import notifGabungTim from '../assets/bcc/notif-gabung-tim.webp'
import notifTimPenuh from '../assets/bcc/notif-tim-penuh.webp'
import notifTimTerbentuk from '../assets/bcc/notif-tim-terbentuk.webp'
import { NamePill, TeamPill } from '../components/AvatarPill'
import { at } from '../components/layout'
import { NotifFrame, type NotifAction } from '../components/NotifFrame'
import { formatDesimal, formatPohon, formatPoin, KG_KARBON_PER_POHON } from '../lib/format'
import type { NotifKind } from '../lib/notif'
import { isSenyuman } from '../lib/programs'
import { inviteUrl, shareOrCopy } from '../lib/share'
import { useMyProfile, useSession } from '../store'
import { seedMission } from '../store/seed'

const BTN_RED: [number, number, number, number] = [63, 637, 267, 30]
const BTN_WHITE: [number, number, number, number] = [32, 690, 329, 46]
const LIHAT_DONASI = 'Lihat donasi lainnya'

/** Misi asli bila ada id dan Supabase aktif; selain itu misi contoh (Tim CACACA). */
function useMission(missionId: string | null) {
  const userId = useSession((s) => s.userId)
  const [mission, setMission] = useState<MissionDetail | null>(null)
  const useSeed = !missionId || !hasBackend()
  useEffect(() => {
    if (useSeed || !missionId) return
    let cancelled = false
    api
      .mission(missionId, userId)
      .then((m) => !cancelled && setMission(m))
      .catch(() => !cancelled && setMission(null))
    return () => {
      cancelled = true
    }
  }, [missionId, userId, useSeed])
  return useSeed ? seedMission : mission
}

/** Rute `/notif/:kind`: layar notifikasi dari frame Figma bcc. */
export default function NotifikasiScreen() {
  const { kind } = useParams()
  const [q] = useSearchParams()
  const profile = useMyProfile()
  const mission = useMission(q.get('mission'))
  const [copied, setCopied] = useState(false)

  const name = (profile?.nickname ?? '').toUpperCase()
  const senyuman = q.get('program') === 'senyuman' || (!!q.get('mission') && isSenyuman(mission?.program))
  const poin = Number(q.get('poin') ?? 0)
  const team = (q.get('tim') ?? mission?.team.name ?? '').toUpperCase()

  switch (kind as NotifKind) {
    case 'donasi':
      return (
        <NotifFrame
          bg={notifDonasi}
          pageBackground="#B9E6E0"
          variant="card"
          title={['CONGRATULATION', name]}
          bodyY={526}
          body={`Kamu telah berhasil memulai langkah kebaikan dengan mendonasikan ${senyuman ? `${formatPoin(poin)} poin` : formatPohon(poin).toLowerCase()}. Mari lanjutkan aksi ini dan salurkan kebaikanmu`}
          actions={[{ area: BTN_RED, label: LIHAT_DONASI, to: '/donasi' }]}
          closeTo="/donasi"
        />
      )

    case 'target-individu': {
      const pohon = Number(q.get('pohon') ?? 1)
      return (
        <NotifFrame
          bg={senyuman ? heroSenyumIndividu : heroBumiIndividu}
          pageBackground={senyuman ? '#FFFBE6' : '#F7FBE6'}
          variant="hero"
          title={[senyuman ? 'GREAT JOB' : 'GREEN HEROES', name]}
          bodyY={135}
          body={
            senyuman ? (
              <>
                Kamu telah berhasil mendonasikan <b>{formatPoin(poin)} poin</b> untuk program Sambungkan Senyuman.
              </>
            ) : (
              `Aksi nyatamu menghadirkan ${formatDesimal(pohon)} pohon baru dan mengurangi emisi karbon sebesar ${formatDesimal(pohon * KG_KARBON_PER_POHON)} kg.`
            )
          }
          actions={[{ area: BTN_WHITE, label: LIHAT_DONASI, to: '/donasi' }]}
          closeTo="/donasi"
          onShare={() =>
            void shareOrCopy(
              'Jaga Bumi',
              senyuman
                ? `Aku mendonasikan ${formatPoin(poin)} poin untuk Sambungkan Senyuman di MyTelkomsel.`
                : `Aku menghadirkan ${formatDesimal(pohon)} pohon baru lewat Jaga Bumi MyTelkomsel. Yuk ikut berdampak!`,
            )
          }
        >
          <NamePill x={101} y={498} name={profile?.nickname ?? ''} avatar={profile?.avatar ?? null} theme={senyuman ? 'senyuman' : 'bumi'} />
        </NotifFrame>
      )
    }

    case 'target-tim': {
      const pohon = mission?.target_trees ?? 1
      const others = mission ? Math.max(0, mission.active_members - 1) : 0
      const avatars = [profile?.avatar ?? null, ...(mission?.members.filter((m) => !m.is_me).map((m) => m.avatar) ?? [])]
      const missionId = q.get('mission')
      return (
        <NotifFrame
          bg={senyuman ? heroSenyumTim : heroBumiTim}
          pageBackground={senyuman ? '#FFFBE6' : '#F7FBE6'}
          variant="hero"
          title={[senyuman ? 'GREAT JOB' : 'GREEN HEROES', `TIM ${team}`]}
          bodyY={135}
          body={
            senyuman ? (
              <>
                Timmu telah berhasil mendonasikan <b>{formatPoin(poin || (mission?.collected_points ?? 0))} poin</b> untuk program Sambungkan Senyuman.
              </>
            ) : (
              `Aksi nyata timmu menghadirkan ${formatDesimal(pohon)} pohon baru dan mengurangi emisi karbon sebesar ${formatDesimal(pohon * KG_KARBON_PER_POHON)} kg.`
            )
          }
          actions={[{ area: BTN_WHITE, label: LIHAT_DONASI, to: '/donasi' }]}
          // FR-50: setelah target tim tercapai, tutup notifikasi → Rekap Aksiku.
          closeTo={missionId ? `/rekap/${missionId}` : '/donasi'}
          onShare={() =>
            void shareOrCopy(
              senyuman ? 'Sambungkan Senyuman' : 'Jaga Bumi',
              senyuman
                ? `Tim ${team} berhasil mendonasikan ${formatPoin(poin || (mission?.collected_points ?? 0))} poin untuk Sambungkan Senyuman di MyTelkomsel!`
                : `Tim ${team} menghadirkan ${formatDesimal(pohon)} pohon baru lewat Jaga Bumi MyTelkomsel!`,
            )
          }
        >
          <TeamPill x={77} y={495} avatars={avatars} others={others} theme={senyuman ? 'senyuman' : 'bumi'} />
        </NotifFrame>
      )
    }

    case 'tim-terbentuk': {
      const link = mission ? inviteUrl(mission.invite_code) : ''
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(link)
          setCopied(true)
        } catch {
          setCopied(false)
        }
      }
      const actions: NotifAction[] = [
        { area: BTN_RED, label: 'Undang sekarang', onClick: () => void shareOrCopy(`Gabung Tim ${team}`, `Yuk gabung Tim ${team} di Jaga Bumi MyTelkomsel!`, link) },
        { area: [292, 680, 40, 33], label: 'Salin tautan undangan', onClick: () => void copy() },
      ]
      return (
        <NotifFrame
          bg={notifTimTerbentuk}
          pageBackground="#B9E6E0"
          variant="card"
          title={['CONGRATULATION', name]}
          bodyY={526}
          body={
            <>
              Tim {team} resmi terbentuk.
              <br />
              Mari undang teman-temanmu untuk melengkapi tim dan menyalurkan donasi bersama.
            </>
          }
          actions={actions}
          closeTo="/leaderboard"
        >
          <p style={at(75, 684, 215, 24, { fontSize: 12.5, lineHeight: '24px' })} className="truncate text-donasi-ink">
            {link}
          </p>
          <p style={at(64, 716, 267, 14, { fontSize: 9 })} className="text-center font-medium text-donasi-ink" aria-live="polite">
            {copied ? 'Tautan disalin' : ''}
          </p>
        </NotifFrame>
      )
    }

    case 'gabung-tim':
      return (
        <NotifFrame
          bg={notifGabungTim}
          pageBackground="#FFB3C0"
          variant="card"
          title={['CONGRATULATION', name]}
          bodyY={554}
          body={`Kamu telah bergabung bersama Tim ${team}. Mari kumpulkan Poin Aksi bersama timmu dan ${senyuman ? 'hadirkan senyuman untuk anak pedalaman!' : 'wujudkan penanaman pohon pertama!'}`}
          actions={[{ area: BTN_RED, label: `LIHAT LEADERBOARD TIM ${team}`, render: true, to: '/leaderboard' }]}
          closeTo="/leaderboard"
        />
      )

    case 'tim-penuh':
      return (
        <NotifFrame
          bg={notifTimPenuh}
          pageBackground="#FFB3C0"
          variant="card"
          title={['TIM SUDAH PENUH', name]}
          bodyY={549}
          body={`Sayang sekali, kamu tidak bisa masuk karena kuota Tim ${team} sudah lengkap. Yuk, buat tim kebaikanmu sendiri dan undang teman-temanmu!`}
          actions={[
            { area: [63, 649, 267, 30], label: 'Buat timku', to: '/donasi/tim' },
            { area: [63, 691, 267, 30], label: LIHAT_DONASI, to: '/donasi' },
          ]}
          closeTo="/donasi"
        />
      )

    default:
      return <Navigate to="/donasi" replace />
  }
}
