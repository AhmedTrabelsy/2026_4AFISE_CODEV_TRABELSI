'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createInitialFarm, calculateScores } from '@/lib/simulation'
import type { Farm, GameScores } from '@/lib/simulation/types'
import { startingTreasury, type CharacterId, type Difficulty, type UserProfile } from '@/lib/game/profile-types'
import GameCanvas from '@/components/game/canvas-game'
import TopBar from '@/components/game/top-bar'
import Hud from '@/components/game/hud'
import Controls from '@/components/game/controls'
import GameOver from '@/components/game/game-over'
import StartScreen from '@/components/game/start-screen'
import GuideOverlay from '@/components/game/guide-overlay'
import { getGameStatus } from '@/components/game/gamification'

type ToastTone = 'ok' | 'err' | 'info'
type SaveStatus = 'saved' | 'saving' | 'error' | 'idle'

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

async function readJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) {
    const msg = (data as { error?: string }).error || 'Erreur serveur'
    throw new Error(msg)
  }
  return data
}

export default function Home() {
  const [farm, setFarm] = useState<Farm | null>(null)
  const [scores, setScores] = useState<GameScores | null>(null)
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)

  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null)
  const [hasSave, setHasSave] = useState(false)
  const [savedFarm, setSavedFarm] = useState<Farm | null>(null)

  const [booting, setBooting] = useState(true)
  const [busy, setBusy] = useState(false)
  const [screenError, setScreenError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [showGuide, setShowGuide] = useState(false)
  const [guideSeen, setGuideSeen] = useState(false)

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const skipNextAutosave = useRef(true)
  const latestFarm = useRef<Farm | null>(null)

  useEffect(() => {
    latestFarm.current = farm
  }, [farm])

  const notify = useCallback((text: string, tone: ToastTone = 'info') => {
    setToast({ text, tone, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(timer)
  }, [toast])

  const loadProfiles = useCallback(async () => {
    const data = await readJson<{ profiles: UserProfile[] }>(await fetch('/api/profiles', { cache: 'no-store' }))
    setProfiles(data.profiles)
    return data.profiles
  }, [])

  const loadSessionAndSave = useCallback(async () => {
    const session = await readJson<{ profile: UserProfile | null }>(await fetch('/api/session', { cache: 'no-store' }))
    setSelectedProfile(session.profile)
    if (session.profile) {
      const saveData = await readJson<{ save: { farm: Farm } | null }>(await fetch('/api/save', { cache: 'no-store' }))
      const sf = (saveData.save?.farm as Farm | undefined) ?? null
      setSavedFarm(sf)
      setHasSave(Boolean(sf))
      return { profile: session.profile, save: sf }
    }
    setSavedFarm(null)
    setHasSave(false)
    return { profile: null as UserProfile | null, save: null as Farm | null }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setBooting(true)
        const [profs] = await Promise.all([loadProfiles(), loadSessionAndSave()])
        if (cancelled) return
        setProfiles(profs)
      } catch (e) {
        if (!cancelled) setScreenError(e instanceof Error ? e.message : 'Erreur de chargement')
      } finally {
        if (!cancelled) setBooting(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [loadProfiles, loadSessionAndSave])

  const persistFarm = useCallback(async (nextFarm: Farm) => {
    setSaveStatus('saving')
    try {
      await readJson(await fetch('/api/save', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ farm: nextFarm }),
      }))
      setSavedFarm(nextFarm)
      setHasSave(true)
      setSaveStatus('saved')
    } catch (e) {
      setSaveStatus('error')
      notify(e instanceof Error ? e.message : 'Erreur de sauvegarde', 'err')
    }
  }, [notify])

  // Autosave (debounced) on farm changes while in game.
  useEffect(() => {
    if (!farm || !selectedProfile) return
    if (skipNextAutosave.current) {
      skipNextAutosave.current = false
      return
    }
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      void persistFarm(farm)
    }, 1500)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [farm, selectedProfile, persistFarm])

  // Flush pending save on tab close.
  useEffect(() => {
    const flush = () => {
      if (saveTimer.current && latestFarm.current && selectedProfile) {
        clearTimeout(saveTimer.current)
        saveTimer.current = null
        const body = JSON.stringify({ farm: latestFarm.current })
        // best-effort; keepalive allows request during unload
        void fetch('/api/save', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body, keepalive: true })
      }
    }
    window.addEventListener('beforeunload', flush)
    return () => window.removeEventListener('beforeunload', flush)
  }, [selectedProfile])

  const handleFarmChange = useCallback((nextFarm: Farm) => {
    setFarm(nextFarm)
    setScores(calculateScores(nextFarm))
  }, [])

  const startGameWithFarm = useCallback(async (nextFarm: Farm, announce?: string) => {
    skipNextAutosave.current = true
    setFarm(nextFarm)
    setScores(calculateScores(nextFarm))
    setSelectedFieldId(nextFarm.fields[0]?.id ?? null)
    setToast(null)
    await persistFarm(nextFarm)
    if (announce) notify(announce, 'ok')
    if (!guideSeen) {
      setShowGuide(true)
      setGuideSeen(true)
    }
  }, [persistFarm, notify, guideSeen])

  const handleSelectProfile = useCallback(async (id: string) => {
    try {
      setBusy(true)
      setScreenError(null)
      const data = await readJson<{ profile: UserProfile }>(await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: id }),
      }))
      setSelectedProfile(data.profile)
      const saveData = await readJson<{ save: { farm: Farm } | null }>(await fetch('/api/save', { cache: 'no-store' }))
      const sf = (saveData.save?.farm as Farm | undefined) ?? null
      setSavedFarm(sf)
      setHasSave(Boolean(sf))
      setProfiles(await loadProfiles())
    } catch (e) {
      setScreenError(e instanceof Error ? e.message : 'Impossible de sélectionner le profil')
    } finally {
      setBusy(false)
    }
  }, [loadProfiles])

  const handleCreateProfile = useCallback(async (data: { name: string; farmName: string; characterId: CharacterId; difficulty: Difficulty }) => {
    try {
      setBusy(true)
      setScreenError(null)
      const created = await readJson<{ profile: UserProfile }>(await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }))
      await readJson(await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: created.profile.id }),
      }))
      setSelectedProfile(created.profile)
      setSavedFarm(null)
      setHasSave(false)
      setProfiles(await loadProfiles())
    } catch (e) {
      setScreenError(e instanceof Error ? e.message : 'Impossible de créer le profil')
    } finally {
      setBusy(false)
    }
  }, [loadProfiles])

  const handleNewGame = useCallback(async (data: { farmName: string; characterId: CharacterId; difficulty: Difficulty }) => {
    if (!selectedProfile) return
    try {
      setBusy(true)
      setScreenError(null)
      const nextFarmName = data.farmName.trim() || selectedProfile.farmName || 'Ma ferme'
      const updated = await readJson<{ profile: UserProfile }>(await fetch('/api/profiles', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmName: nextFarmName,
          characterId: data.characterId,
          difficulty: data.difficulty,
        }),
      }))
      setSelectedProfile(updated.profile)
      setProfiles(await loadProfiles())
      const nextFarm = createInitialFarm(nextFarmName, {
        startingTreasury: startingTreasury(data.difficulty),
      })
      await startGameWithFarm(nextFarm, 'Nouvelle partie créée')
    } catch (e) {
      setScreenError(e instanceof Error ? e.message : 'Impossible de créer la partie')
    } finally {
      setBusy(false)
    }
  }, [selectedProfile, loadProfiles, startGameWithFarm])

  const handleContinue = useCallback(async () => {
    if (!savedFarm) return
    try {
      setBusy(true)
      setScreenError(null)
      skipNextAutosave.current = true
      setFarm(savedFarm)
      setScores(calculateScores(savedFarm))
      setSelectedFieldId(savedFarm.fields[0]?.id ?? null)
      setSaveStatus('saved')
      notify('Partie chargée', 'ok')
      if (!guideSeen) { setShowGuide(true); setGuideSeen(true) }
    } finally {
      setBusy(false)
    }
  }, [savedFarm, notify, guideSeen])

  const handleLogout = useCallback(async () => {
    try {
      setBusy(true)
      setScreenError(null)
      if (saveTimer.current && latestFarm.current) {
        clearTimeout(saveTimer.current)
        saveTimer.current = null
        await persistFarm(latestFarm.current)
      }
      await fetch('/api/session', { method: 'DELETE' })
      setSelectedProfile(null)
      setFarm(null)
      setScores(null)
      setSavedFarm(null)
      setHasSave(false)
      setSaveStatus('idle')
      setShowGuide(false)
      setProfiles(await loadProfiles())
    } catch (e) {
      setScreenError(e instanceof Error ? e.message : 'Impossible de changer d\'utilisateur')
    } finally {
      setBusy(false)
    }
  }, [loadProfiles, persistFarm])

  const restart = useCallback(async () => {
    if (!selectedProfile) return
    try {
      setBusy(true)
      const next = createInitialFarm(selectedProfile.farmName || 'Ma ferme', {
        startingTreasury: startingTreasury(selectedProfile.difficulty),
      })
      await startGameWithFarm(next, 'Nouvelle partie prête')
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Impossible de recommencer', 'err')
    } finally {
      setBusy(false)
    }
  }, [selectedProfile, startGameWithFarm, notify])

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pasture-950 text-slate-200">
        <div className="panel px-6 py-4 text-sm">Chargement de Terre &amp; Troupeau...</div>
      </div>
    )
  }

  const inGame = Boolean(farm && scores && selectedProfile)
  if (!inGame || !farm || !scores || !selectedProfile) {
    return (
      <>
        <StartScreen
          profiles={profiles}
          selectedProfile={selectedProfile}
          hasSave={hasSave}
          onSelectProfile={(id) => void handleSelectProfile(id)}
          onCreateProfile={handleCreateProfile}
          onContinue={() => void handleContinue()}
          onNewGame={handleNewGame}
          onLogout={() => void handleLogout()}
          busy={busy}
          error={screenError}
        />
        <GuideOverlay open={showGuide} onClose={() => setShowGuide(false)} />
      </>
    )
  }

  const gameStatus = getGameStatus(farm, scores)
  const gameOver = gameStatus !== 'playing'

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-pasture-950 text-slate-100">
      <TopBar
        farm={farm}
        scores={scores}
        profileName={selectedProfile.name}
        saveStatus={saveStatus}
        onOpenGuide={() => setShowGuide(true)}
        onChangeUser={() => void handleLogout()}
      />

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
      <GameOver farm={farm} scores={scores} onRestart={() => void restart()} />

      <GuideOverlay open={showGuide} onClose={() => setShowGuide(false)} />
    </div>
  )
}
