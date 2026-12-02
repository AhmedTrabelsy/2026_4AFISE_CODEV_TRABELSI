import GameCanvas from '@/components/game/canvas-game'
import Hud from '@/components/game/hud'
import Controls from '@/components/game/controls'

export default function Home() {
  return (
    <div className="relative w-screen h-screen bg-farm-sky text-white overflow-hidden">
      <GameCanvas />
      <Hud />
      <Controls />
    </div>
  )
}
