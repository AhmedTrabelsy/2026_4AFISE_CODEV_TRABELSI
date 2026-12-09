"use client"

interface Props {
  open: boolean
  onClose: () => void
}

export default function GuideOverlay({ open, onClose }: Props) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-pasture-950/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Guide du jeu"
    >
      <div className="panel w-full max-w-2xl animate-pop-in overflow-hidden border border-leaf-400/25">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-leaf-500/10 px-5 py-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-leaf-300">Guide du joueur</div>
            <h2 className="mt-1 text-xl font-bold text-white">Comment jouer à Terre &amp; Troupeau</h2>
            <p className="mt-1 text-sm text-slate-300">
              Gérez une ferme régénérative sur 8 ans en équilibrant production, sol, nature et climat.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm text-slate-200 hover:bg-white/10"
            aria-label="Fermer le guide"
          >
            Fermer
          </button>
        </div>

        <div className="scroll-thin max-h-[72vh] space-y-4 overflow-y-auto px-5 py-4 text-sm text-slate-200">
          <section>
            <h3 className="font-semibold text-white">🎯 Objectif</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-300">
              <li>
                Survivre <b className="text-white">32 saisons</b> (8 ans).
              </li>
              <li>
                Atteindre les 4 scores au-dessus de <b className="text-leaf-300">60</b> : Profit, Santé des sols, Biodiversité, Carbone.
              </li>
              <li>
                Garder une <b className="text-sun">trésorerie positive</b> (la faillite prolongée fait perdre la partie).
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-white">🕹️ Actions principales</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-300">
              <li>
                <b className="text-white">Planter / récolter</b> : semez selon la saison, puis récoltez à maturité pour gagner de l&apos;argent.
              </li>
              <li>
                <b className="text-white">Irriguer</b> : protège du stress hydrique (coût en trésorerie).
              </li>
              <li>
                <b className="text-white">Fertiliser</b> : chimique = boost rapide mais impact négatif ; organique = plus durable.
              </li>
              <li>
                <b className="text-white">Couvert végétal / haie</b> : améliore la matière organique, la biodiversité et le carbone.
              </li>
              <li>
                <b className="text-white">Troupeau</b> : déplacez-le pour pâturer sans surpâturer la parcelle.
              </li>
              <li>
                <b className="text-white">Jour suivant</b> : fait avancer la simulation (météo, croissance, impacts).
              </li>
            </ul>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <h3 className="font-semibold text-white">💰 Achats</h3>
              <p className="mt-1 text-slate-300">
                Investissez dans l&apos;irrigation et le bétail. Les intrants (semences, engrais, eau) coûtent aussi de l&apos;argent : anticipez votre trésorerie.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <h3 className="font-semibold text-white">🏅 Missions</h3>
              <p className="mt-1 text-slate-300">
                Les missions guident votre progression (première récolte, sol, biodiversité, carbone, maîtrise régénérative) et débloquent des récompenses.
              </p>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-white">⚖️ Victoire / défaite</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-300">
              <li>
                <b className="text-leaf-300">Victoire</b> : atteindre l&apos;objectif régénératif sur la durée.
              </li>
              <li>
                <b className="text-red-300">Défaite</b> : effondrement écologique (sol/biodiversité) ou faillite durable (trésorerie négative trop longtemps).
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-white">💾 Sauvegarde</h3>
            <p className="mt-1 text-slate-300">
              Votre partie est sauvegardée automatiquement sur le serveur pour votre profil. Vous pouvez fermer la page et cliquer sur{" "}
              <b className="text-white">Continuer</b> en revenant. Le bouton <b className="text-white">Changer</b> permet de changer d&apos;utilisateur.
            </p>
          </section>

          <div className="rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
            Astuce : il n&apos;y a pas de solution parfaite. Observez les indicateurs, testez, et cherchez un équilibre entre rendement court terme et santé long terme.
          </div>
        </div>
      </div>
    </div>
  )
}
