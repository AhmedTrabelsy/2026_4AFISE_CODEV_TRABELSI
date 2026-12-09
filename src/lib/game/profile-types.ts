export type Difficulty = "easy" | "normal" | "hard"
export type CharacterId = "maraicher" | "eleveur" | "polyculture"

export interface UserProfile {
  id: string
  name: string
  farmName: string
  characterId: CharacterId
  difficulty: Difficulty
  createdAt: string
  updatedAt: string
}

export interface SaveGameMeta {
  profileId: string
  version: 1
  savedAt: string
}

export const CHARACTERS: { id: CharacterId; name: string; emoji: string; role: string; desc: string }[] = [
  { id: "maraicher", name: "Maraîcher·e", emoji: "🥕", role: "Cultures & sols", desc: "Spécialiste des cultures vivrières. Bonus narratif: sens de la rotation." },
  { id: "eleveur", name: "Éleveur·se", emoji: "🐄", role: "Bétail & prairies", desc: "À l'aise avec le pâturage tournant et le bien-être animal." },
  { id: "polyculture", name: "Polyculteur·se", emoji: "🌾", role: "Équilibre global", desc: "Vision d'ensemble: équilibre cultures, élevage et biodiversité." },
]

export const DIFFICULTIES: { id: Difficulty; name: string; desc: string; treasury: number }[] = [
  { id: "easy", name: "Facile", desc: "Trésorerie de départ confortable", treasury: 8000 },
  { id: "normal", name: "Normal", desc: "Équilibre réaliste", treasury: 5000 },
  { id: "hard", name: "Difficile", desc: "Marge serrée, chaque choix compte", treasury: 3000 },
]

export function startingTreasury(difficulty: Difficulty): number {
  return DIFFICULTIES.find(d => d.id === difficulty)?.treasury ?? 5000
}
