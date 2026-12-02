'use client'

import { useCallback, useState } from 'react'
import { createInitialFarm, calculateScores } from '@/lib/simulation'
import type { Farm, GameScores } from '@/lib/simulation/types'
import GameCanvas from '@/components/game/canvas-game'
import Hud from '@/components/game/hud'
import Controls from '@/components/game/controls'

export default function Home() {
  const [farm, setFarm] = useState<Farm>(() => createInitialFarm('Ferme de Trabelsi'))
  const [scores, setScores] = useState<GameScores>(() => calculateScores(farm))

  const handleFarmChange = useCallback((nextFarm: Farm) => {
    setFarm(nextFarm)
    setScores(calculateScores(nextFarm))
  }, [])

  return (
    <div className="relative w-screen h-screen bg-farm-sky text-white overflow-hidden">
      <GameCanvas farm={farm} />
      <Hud farm={farm} scores={scores} />
      <Controls farm={farm} onFarmChange={handleFarmChange} />
    </div>
  )
}
