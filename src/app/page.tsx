'use client'

import { useCallback, useEffect, useState } from 'react'
import { createInitialFarm, calculateScores } from '@/lib/simulation'
import type { Farm, GameScores } from '@/lib/simulation/types'
import GameCanvas from '@/components/game/canvas-game'
import TopBar from '@/components/game/top-bar'
import Hud from '@/components/game/hud'
import Controls from '@/components/game/controls'
import GameOver from '@/components/game/game-over'
import { getGameStatus } from '@/components/game/gamification'

type ToastTone = 'ok' | 'err' | 'info'

interface ToastState {
  text: string
  tone: ToastTone
  id: number
}

const TOAST_STYLES: Record<ToastTone, string> = {
  ok: 'border-leaf-400/40 bg-leaf-700/90 text-white',
  err: 'border-red-400/40 bg-red-900/90 text-red-50',
  info: 'border-sky-400/40 bg-sky-900/90 text-sky-50',
}

const TOAST_ICON: Record<ToastTone, string> = {
  ok: '✅',
  err: '⚠️',
  info: 'ℹ️',
}

export default function Home() {
  const [farm, setFarm] = useState<Farm>(() => createInitialFarm('Ferme de Trabelsi'))
  const [scores, setScores] = useState<GameScores>(() => calculateScores(farm))
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(() => farm.fields[0]?.id ?? null)
  const [toast, setToast] = useState<ToastState | null>(null)

  const handleFarmChange = useCallback((nextFarm: Farm) => {
    setFarm(nextFarm)
    setScores(calculateScores(nextFarm))
  }, [])

  const notify = useCallback((text: string, tone: ToastTone = 'info') => {
    setToast({ text, tone, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(timer)
  }, [toast])

  const restart = useCallback(() => {
    const next = createInitialFarm('Ferme de Trabelsi')
    setFarm(next)
    setScores(calculateScores(next))
    setSelectedFieldId(next.fields[0]?.id ?? null)
    setToast(null)
  }, [])

  const gameStatus = getGameStatus(farm, scores)
  const gameOver = gameStatus !== 'playing'

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-pasture-950 text-slate-100">
      <TopBar farm={farm} scores={scores} />

      <div className="flex min-h-0 flex-1 gap-3 p-3">
        {/* Left: scores + inspector */}
        <aside className="scroll-thin hidden w-[300px] shrink-0 overflow-y-auto lg:block">
          <Hud farm={farm} scores={scores} selectedFieldId={selectedFieldId} />
        </aside>

        {/* Center: farm map */}
        <main className="relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-white/10 shadow-panel">
          <GameCanvas
            farm={farm}
            selectedFieldId={selectedFieldId}
            onSelectField={setSelectedFieldId}
          />

          {/* Toast */}
          {toast && (
            <div
              key={toast.id}
              className={`pointer-events-none absolute bottom-16 left-1/2 z-20 max-w-[80%] -translate-x-1/2 animate-toast-in rounded-xl border px-4 py-2.5 text-center text-sm font-medium shadow-lg backdrop-blur ${TOAST_STYLES[toast.tone]}`}
            >
              <span className="mr-1.5">{TOAST_ICON[toast.tone]}</span>
              {toast.text}
            </div>
          )}
        </main>

        {/* Right: actions */}
        <aside className="scroll-thin w-[340px] shrink-0 overflow-y-auto">
          <Controls
            farm={farm}
            onFarmChange={handleFarmChange}
            selectedFieldId={selectedFieldId}
            onSelectField={setSelectedFieldId}
            onNotify={notify}
            gameOver={gameOver}
          />
        </aside>
      </div>

      {/* End-of-game overlay (won / lost) */}
      <GameOver farm={farm} scores={scores} onRestart={restart} />
    </div>
  )
}
