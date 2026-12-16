"use client"

import { useEffect, useState } from "react"
import { CHARACTERS, DIFFICULTIES, type CharacterId, type Difficulty, type UserProfile } from "@/lib/game/profile-types"

interface Props {
  profiles: UserProfile[]
  selectedProfile: UserProfile | null
  hasSave: boolean
  onSelectProfile: (id: string) => void
  onCreateProfile: (data: { name: string; farmName: string; characterId: CharacterId; difficulty: Difficulty }) => Promise<void>
  onContinue: () => void
  onNewGame: (data: { farmName: string; characterId: CharacterId; difficulty: Difficulty }) => Promise<void>
  onLogout: () => void
  busy?: boolean
  error?: string | null
}

export default function StartScreen({
  profiles,
  selectedProfile,
  hasSave,
  onSelectProfile,
  onCreateProfile,
  onContinue,
  onNewGame,
  onLogout,
  busy,
  error,
}: Props) {
  const [name, setName] = useState("")
  const [farmName, setFarmName] = useState(selectedProfile?.farmName || "Ma ferme")
  const [characterId, setCharacterId] = useState<CharacterId>(selectedProfile?.characterId || "polyculture")
  const [difficulty, setDifficulty] = useState<Difficulty>(selectedProfile?.difficulty || "normal")
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    if (selectedProfile) {
      setFarmName(selectedProfile.farmName)
      setCharacterId(selectedProfile.characterId)
      setDifficulty(selectedProfile.difficulty)
    } else {
      setFarmName("")
      setCharacterId("polyculture")
      setDifficulty("normal")
    }
  }, [selectedProfile])

  const canCreate = name.trim().length >= 2 && farmName.trim().length >= 2

  return (
    <div className="min-h-screen w-screen overflow-y-auto bg-pasture-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-8 lg:flex-row">
        <div className="flex-1">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-leaf-400/30 bg-leaf-700/20 px-3 py-1 text-xs text-leaf-200">
            <span>🌱</span><span>Serious game — Agriculture &amp; élevage</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">Terre &amp; Troupeau</h1>
          <p className="mt-2 text-lg text-leaf-200">Regenerative Farm Steward</p>
          <div className="panel mt-6 p-5">
            <h2 className="text-lg font-semibold text-white">L&apos;histoire</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Vous héritez d&apos;une ferme familiale en déclin. Les sols sont fatigués, la trésorerie fragile, la biodiversité s&apos;effondre.
              Votre mission : en <span className="text-leaf-300 font-semibold">8 ans (32 saisons)</span>, transformer cette exploitation en une ferme régénérative
              viable — en équilibrant <span className="text-amber-300">profit</span>, <span className="text-leaf-300">santé des sols</span>,
              <span className="text-sky-300"> biodiversité</span> et <span className="text-emerald-300">carbone</span>.
            </p>
            <p className="mt-3 text-sm text-slate-400">Chaque décision a des compromis. Il n&apos;y a pas de solution magique — seulement de la gestion.</p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="panel p-4">
              <div className="text-sm font-semibold text-white">👩‍🌾 Conseillère agronome (PNJ)</div>
              <p className="mt-1 text-xs text-slate-400">« Surveille le pH, la matière organique et l&apos;azote. La rotation et les couverts nourrissent le sol. »</p>
            </div>
            <div className="panel p-4">
              <div className="text-sm font-semibold text-white">🧑‍⚕️ Conseiller vétérinaire (PNJ)</div>
              <p className="mt-1 text-xs text-slate-400">« Le pâturage tournant protège l&apos;herbe et le bien-être animal. Le surpâturage coûte cher. »</p>
            </div>
          </div>

          <button className="mt-4 text-sm text-sky-300 underline underline-offset-2 hover:text-sky-200" onClick={() => setShowGuide(v => !v)}>
            {showGuide ? "Masquer le guide" : "📘 Voir le guide / comment jouer"}
          </button>
          {showGuide && (
            <div className="panel mt-3 p-4 text-sm text-slate-300">
              <div className="font-semibold text-white mb-2">Guide rapide</div>
              <ul className="list-disc space-y-1 pl-5">
                <li><b>Objectif :</b> survivre 32 saisons avec les 4 scores &gt; 60 et une trésorerie positive.</li>
                <li><b>Actions :</b> planter, irriguer, fertiliser (chimique/organique), semer un couvert, planter une haie, déplacer le troupeau.</li>
                <li><b>Économie :</b> achète l&apos;irrigation et le bétail. Les intrants coûtent de l&apos;argent.</li>
                <li><b>Scores :</b> Profit, Santé des sols, Biodiversité, Carbone — tout est lié.</li>
                <li><b>Sauvegarde :</b> ta partie est sauvegardée automatiquement sur le serveur (par profil utilisateur).</li>
              </ul>
            </div>
          )}
        </div>

        <div className="w-full max-w-xl">
          <div className="panel p-5">
            <h2 className="text-xl font-semibold text-white">Jouer</h2>
            {error && <div className="mt-3 rounded-lg border border-red-400/30 bg-red-900/30 px-3 py-2 text-sm text-red-200">{error}</div>}

            {!selectedProfile ? (
              <>
                <p className="mt-2 text-sm text-slate-400">Choisis un profil existant ou crée-en un nouveau (multi-utilisateur).</p>
                <div className="mt-4 space-y-2">
                  {profiles.length === 0 && <div className="text-sm text-slate-500">Aucun profil pour l&apos;instant.</div>}
                  {profiles.map(p => (
                    <button
                      key={p.id}
                      onClick={() => onSelectProfile(p.id)}
                      className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-left hover:bg-white/10"
                    >
                      <div>
                        <div className="font-medium text-white">{p.name} <span className="text-slate-400">— {p.farmName}</span></div>
                        <div className="text-xs text-slate-400">{CHARACTERS.find(c=>c.id===p.characterId)?.emoji} {CHARACTERS.find(c=>c.id===p.characterId)?.name} · {DIFFICULTIES.find(d=>d.id===p.difficulty)?.name}</div>
                      </div>
                      <span className="text-slate-400">→</span>
                    </button>
                  ))}
                </div>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <h3 className="font-medium text-white">Nouveau profil</h3>
                  <div className="mt-3 grid gap-3">
                    <label className="text-sm">Nom du joueur
                      <input className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2" value={name} onChange={e=>setName(e.target.value)} placeholder="Ex: Ahmed" />
                    </label>
                    <label className="text-sm">Nom de la ferme
                      <input className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2" value={farmName} onChange={e=>setFarmName(e.target.value)} placeholder="Ex: Ferme des Coteaux" />
                    </label>
                    <div>
                      <div className="mb-2 text-sm">Personnage</div>
                      <div className="grid gap-2">
                        {CHARACTERS.map(c => (
                          <button key={c.id} type="button" onClick={()=>setCharacterId(c.id)} className={`rounded-xl border px-3 py-2 text-left ${characterId===c.id?'border-leaf-400/60 bg-leaf-700/20':'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                            <div className="font-medium">{c.emoji} {c.name} <span className="text-xs text-slate-400">— {c.role}</span></div>
                            <div className="text-xs text-slate-400">{c.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 text-sm">Difficulté</div>
                      <div className="grid grid-cols-3 gap-2">
                        {DIFFICULTIES.map(d => (
                          <button key={d.id} type="button" onClick={()=>setDifficulty(d.id)} className={`rounded-xl border px-2 py-2 text-center ${difficulty===d.id?'border-amber-400/60 bg-amber-700/20':'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                            <div className="text-sm font-medium">{d.name}</div>
                            <div className="text-[11px] text-slate-400">{d.treasury} €</div>
                          </button>
                        ))}
                      </div>
                    </div>
                    <button disabled={!canCreate || busy} onClick={() => onCreateProfile({ name, farmName, characterId, difficulty })}
                      className="mt-1 rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white hover:bg-leaf-500 disabled:opacity-50">
                      {busy ? "Création..." : "Créer le profil et continuer"}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="text-sm text-slate-400">Profil sélectionné</div>
                  <div className="mt-1 text-lg font-semibold text-white">{selectedProfile.name}</div>
                  <div className="text-sm text-slate-300">{CHARACTERS.find(c=>c.id===selectedProfile.characterId)?.emoji} {selectedProfile.farmName} · {DIFFICULTIES.find(d=>d.id===selectedProfile.difficulty)?.name}</div>
                </div>

                <div className="mt-4 grid gap-3">
                  {hasSave ? (
                    <button disabled={busy} onClick={onContinue} className="rounded-xl bg-leaf-600 px-4 py-3 font-semibold text-white hover:bg-leaf-500 disabled:opacity-50">
                      {busy ? "Chargement..." : "▶ Continuer la partie"}
                    </button>
                  ) : (
                    <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-slate-400">Aucune sauvegarde trouvée pour ce profil.</div>
                  )}

                  <div className="rounded-xl border border-white/10 bg-black/10 p-3">
                    <div className="mb-2 text-sm font-medium text-white">Nouvelle partie</div>
                    <div className="grid gap-2">
                      <label className="text-xs text-slate-300">Nom de la ferme
                        <input className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm" value={farmName} onChange={e=>setFarmName(e.target.value)} />
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {CHARACTERS.map(c => (
                          <button key={c.id} type="button" onClick={()=>setCharacterId(c.id)} className={`rounded-lg border px-2 py-1.5 text-center ${characterId===c.id?'border-leaf-400/60 bg-leaf-700/20':'border-white/10 bg-white/5'}`}>
                            <div className="text-xs font-medium">{c.emoji} {c.name}</div>
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {DIFFICULTIES.map(d => (
                          <button key={d.id} type="button" onClick={()=>setDifficulty(d.id)} className={`rounded-lg border px-2 py-2 text-center ${difficulty===d.id?'border-amber-400/60 bg-amber-700/20':'border-white/10 bg-white/5'}`}>
                            <div className="text-xs font-medium">{d.name}</div><div className="text-[10px] text-slate-400">{d.treasury} €</div>
                          </button>
                        ))}
                      </div>
                      <button disabled={busy || farmName.trim().length < 2} onClick={() => onNewGame({ farmName, characterId, difficulty })} className="rounded-xl border border-amber-400/40 bg-amber-700/20 px-4 py-2.5 font-semibold text-amber-100 hover:bg-amber-700/30 disabled:opacity-50">
                        {busy ? "Création..." : "✨ Nouvelle partie"}
                      </button>
                    </div>
                  </div>

                  <button disabled={busy} onClick={onLogout} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 hover:bg-white/10 disabled:opacity-50">
                    Changer d&apos;utilisateur
                  </button>
                </div>
              </>
            )}
          </div>
          <p className="mt-3 text-center text-xs text-slate-500">Sauvegarde côté serveur par profil · Docker/volume compatible</p>
        </div>
      </div>
    </div>
  )
}
