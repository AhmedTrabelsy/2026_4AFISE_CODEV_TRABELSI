import { cookies } from "next/headers"
import { getProfile, type UserProfile } from "./storage"

export const SESSION_COOKIE = "tt_profile"

export async function getSessionProfile(): Promise<UserProfile | null> {
  const id = cookies().get(SESSION_COOKIE)?.value
  if (!id) return null
  return getProfile(id)
}
