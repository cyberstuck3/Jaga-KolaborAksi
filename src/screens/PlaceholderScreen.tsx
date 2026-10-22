import { Artboard } from '../components/Artboard'
import { at } from '../components/layout'
import { BackButton, Footer, Pattern } from '../components/Chrome'

/** Layar yang belum punya desain: sengaja kosong, jangan diimprovisasi. */
export default function PlaceholderScreen({ title, file, message }: { title: string; file?: string; message?: string }) {
  return (
    <Artboard width={393} height={852} pageBackground="#BB1329">
      <div style={at(0, 0, 393, 852, { background: 'linear-gradient(180deg, #FF94A2 4.6%, #BB1329 98%)' })} />
      <Pattern x={-6} y={-42} opacity={0.2} />
      <div style={at(32, 360, 329, 100)} className="flex flex-col items-center justify-center text-center text-white">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm">{message ?? `TODO: menunggu desain dari ${file}`}</p>
      </div>
      <BackButton />
      <Footer y={822} width={393} size={8} />
    </Artboard>
  )
}
