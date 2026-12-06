import PocketBase, { type RecordModel } from 'pocketbase'
import { useEffect, useState } from 'preact/hooks'
import { API_URL } from '../config'

// Client for the "Ask a question" server. The session is kept in localStorage
// by the SDK, so people stay signed in.
export const pb = new PocketBase(API_URL)
pb.autoCancellation(false)

export type Role = 'member' | 'responder' | 'admin'
export interface User extends RecordModel { name: string; role?: Role | '' }
export interface Thread extends RecordModel {
  owner: string; subject: string; status: 'open' | 'answered' | 'closed'; crisis: boolean
  assignee: string; last_message_at: string; created: string; updated: string
  expand?: { owner?: User; assignee?: User }
}
export interface Message extends RecordModel { thread: string; author: string; author_name: string; staff: boolean; body: string; created: string }
export interface Faq extends RecordModel { question: string; answer: string; published: boolean; sort: number }

export const roleOf = (u: User | null) => (u?.role || 'member') as Role
export const isStaff = (u: User | null) => roleOf(u) === 'responder' || roleOf(u) === 'admin'

export function useUser(): User | null {
  const [user, setUser] = useState(() => (pb.authStore.isValid ? (pb.authStore.record as User) : null))
  useEffect(() => {
    // Pick up role changes made by an admin since the last visit.
    if (pb.authStore.isValid && navigator.onLine) pb.collection('users').authRefresh().catch(() => {})
    return pb.authStore.onChange(() => setUser(pb.authStore.isValid ? (pb.authStore.record as User) : null))
  }, [])
  return user
}

/** A readable message from a PocketBase error. */
export function errorText(e: unknown): string {
  const err = e as { status?: number; response?: { message?: string; data?: Record<string, { message?: string }> } }
  if (!navigator.onLine) return 'You are offline. Connect to the internet and try again.'
  if (err?.status === 0) return 'Could not reach the server. Please try again in a moment.'
  if (err?.status === 429) return 'Too many attempts. Please wait a little and try again.'
  const fields = err?.response?.data ?? {}
  const first = Object.entries(fields)[0]
  if (first) return `${first[0]}: ${first[1]?.message ?? 'invalid'}`
  return err?.response?.message || 'Something went wrong. Please try again.'
}

export const when = (iso: string) => {
  const d = new Date(iso.replace(' ', 'T'))
  return isNaN(+d) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}
