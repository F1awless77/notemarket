const BASE = "/api"

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error_message ?? `Request failed: ${res.status}`)
  }
  return res.json()
}

export interface Community {
  id: number
  name: string
  description: string
  picture: string | null
  uuid: string
}

export interface Thread {
  id: number
  title: string
  content: string
  status: "open" | "closed"
  created_at: string
  uuid: string
  user_id: number
  community_id: number
  username?: string
  community_uuid?: string
}

export interface Respond {
  id: number
  content: string
  status: "neutral" | "positive"
  created_at: string
  user_id: number
  thread_id: number
  username?: string
}

export function searchCommunities(q: string) {
  return request<Community[]>(`/comminities/search?q=${encodeURIComponent(q)}`)
}

export function getCommunity(uuid: string) {
  return request<Community[]>(`/comminities/${uuid}`)
}

export function getThreadsByCommunity(uuid: string) {
  return request<Thread[]>(`/threads/get/${uuid}`)
}

export function getThread(uuid: string) {
  return request<Thread>(`/threads/${uuid}`)
}

export function getRespondsByThread(threadUuid: string) {
  return request<Respond[]>(`/responds/thread/${threadUuid}`)
}

export function createThread(title: string, content: string, community_uuid: string) {
  return request<Thread>("/threads/create", {
    method: "POST",
    body: JSON.stringify({ title, content, community_uuid }),
  })
}

export function createRespond(content: string, thread_uuid: string) {
  return request<Respond>("/responds/create", {
    method: "POST",
    body: JSON.stringify({ content, thread_uuid }),
  })
}

export function login(email: string, password: string) {
  return request<{ message: string; user_id: number }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

export function createCommunity(community_name: string, community_description: string) {
  return request<{ message: string }>("/comminities/create", {
    method: "POST",
    body: JSON.stringify({ community_name, community_description }),
  })
}

export interface User {
  id: number
  email: string
  username: string
}

export function getMe() {
  return request<User>("/auth/me")
}

export function logout() {
  return request<{ message: string }>("/auth/logout")
}

export function register(
  email: string,
  username: string,
  password: string,
  confirmed_password: string,
) {
  return request<{ message: string; user_id: number }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, username, password, confirmed_password }),
  })
}
