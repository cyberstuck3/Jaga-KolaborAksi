import { Screen } from '../components/Screen'

/** Layar yang belum punya desain: sengaja kosong, jangan diimprovisasi. */
export default function PlaceholderScreen({ title, file }: { title: string; file: string }) {
  return (
    <Screen background="bg-gradient-to-b from-surface-leaderboard to-surface-leaderboardEnd">
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center text-white">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="mt-2 text-sm">TODO: menunggu desain dari {file}</p>
      </div>
    </Screen>
  )
}
