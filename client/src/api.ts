const BASE = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error_message ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export interface Community {
  id: number;
  name: string;
  description: string;
  picture: string | null;
  uuid: string;
}

export interface Thread {
  id: number;
  title: string;
  content: string;
  status: "open" | "closed";
  created_at: string;
  uuid: string;
  user_id: number;
  community_id: number;
  username?: string;
  user_uuid?: string;
  community_name?: string;
  community_uuid?: string;
  image?: string | null;
}

export interface Respond {
  id: number;
  content: string;
  status: "neutral" | "positive";
  created_at: string;
  user_id: number;
  thread_id: number;
  username?: string;
  user_uuid?: string;
}

export interface Comment {
  id: number;
  content: string;
  created_at: string;
  user_id: number;
  respond_id: number;
  username?: string;
  user_uuid?: string;
}

export interface User {
  id: number;
  uuid: string;
  email: string;
  username: string;
  role: "user" | "moderator" | "Admin";
  pfp?: string | null;
}

export interface UserProfile {
  id: number;
  uuid: string;
  username: string;
  email: string;
  role: string;
  pfp: string | null;
  created_at: string;
}

export function searchCommunities(q: string) {
  return request<Community[]>(`/comminities/search?q=${encodeURIComponent(q)}`);
}

export function searchThreads(q: string) {
  return request<Thread[]>(`/threads/search?q=${encodeURIComponent(q)}`);
}

export interface UserSearchResult {
  id: number;
  uuid: string;
  username: string;
  role: string;
  pfp: string | null;
  created_at: string;
}

export function searchUsers(q: string) {
  return request<UserSearchResult[]>(`/users/search?q=${encodeURIComponent(q)}`);
}

export function getCommunity(uuid: string) {
  return request<Community[]>(`/comminities/${uuid}`);
}

export function getThreadsByCommunity(uuid: string) {
  return request<Thread[]>(`/threads/get/${uuid}`);
}

export function getThread(uuid: string) {
  return request<Thread>(`/threads/${uuid}`);
}

export function getRespondsByThread(threadUuid: string) {
  return request<Respond[]>(`/responds/thread/${threadUuid}`);
}

export function getCommentsByThread(threadUuid: string) {
  return request<Comment[]>(`/comments/thread/${threadUuid}`);
}

export function createThread(
  title: string,
  content: string,
  community_uuid: string,
) {
  return request<Thread>("/threads/create", {
    method: "POST",
    body: JSON.stringify({ title, content, community_uuid }),
  });
}

export function createRespond(content: string, thread_uuid: string) {
  return request<Respond>("/responds/create", {
    method: "POST",
    body: JSON.stringify({ content, thread_uuid }),
  });
}

export function createComment(content: string, respond_id: number) {
  return request<Comment>("/comments/create", {
    method: "POST",
    body: JSON.stringify({ content, respond_id }),
  });
}

export function changeRespondStatus(id: number, status: string) {
  return request<Respond>(`/responds/status/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function changeThreadStatus(uuid: string, status: string) {
  return request<Thread>(`/threads/status/${uuid}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function followCommunity(community_uuid: string) {
  return request<{ message: string }>("/follows/follow", {
    method: "POST",
    body: JSON.stringify({ community_uuid }),
  });
}

export function unfollowCommunity(community_uuid: string) {
  return request<{ message: string }>(`/follows/unfollow/${community_uuid}`, {
    method: "DELETE",
  });
}

export function isFollowing(community_uuid: string) {
  return request<{ following: boolean }>(`/follows/check/${community_uuid}`);
}

export function getFollowedCommunities(userId: number) {
  return request<Community[]>(`/follows/user/${userId}`);
}

export function getFeed() {
  return request<Thread[]>("/feed");
}

export function saveThread(thread_uuid: string) {
  return request<{ message: string }>("/favorites/save", {
    method: "POST",
    body: JSON.stringify({ thread_uuid }),
  });
}

export function unsaveThread(thread_uuid: string) {
  return request<{ message: string }>(`/favorites/unsave/${thread_uuid}`, {
    method: "DELETE",
  });
}

export function getSavedThreads() {
  return request<Thread[]>("/favorites/saved");
}

export function isThreadSaved(thread_uuid: string) {
  return request<{ saved: boolean }>(`/favorites/check/${thread_uuid}`);
}

export function getUserProfile(userUUID: string) {
  return request<UserProfile>(`/users/${userUUID}`);
}

export function login(email: string, password: string) {
  return request<{ message: string; user_id: number }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function createCommunity(
  community_name: string,
  community_description: string,
) {
  return request<{ message: string }>("/comminities/create", {
    method: "POST",
    body: JSON.stringify({ community_name, community_description }),
  });
}

export function getMe() {
  return request<User>("/auth/me");
}

export function logout() {
  return request<{ message: string }>("/auth/logout");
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
  });
}

/* ── Admin ── */

export interface AdminUser {
  id: number;
  uuid: string;
  username: string;
  email: string;
  role: string;
  pfp: string | null;
  created_at: string;
}

export interface AdminRespond {
  id: number;
  content: string;
  status: string;
  created_at: string;
  user_id: number;
  thread_id: number;
  username: string;
  user_uuid: string;
  thread_uuid: string;
  thread_title: string;
}

export interface AdminComment {
  id: number;
  content: string;
  created_at: string;
  user_id: number;
  respond_id: number;
  username: string;
  user_uuid: string;
}

export function adminGetUsers() {
  return request<AdminUser[]>("/admin/users");
}

export function adminDeleteUser(id: number) {
  return request<{ message: string }>(`/admin/users/${id}`, { method: "DELETE" });
}

export function adminGetCommunities() {
  return request<Community[]>("/admin/communities");
}

export function adminDeleteCommunity(uuid: string) {
  return request<{ message: string }>(`/admin/communities/${uuid}`, { method: "DELETE" });
}

export function adminGetThreads() {
  return request<Thread[]>("/admin/threads");
}

export function adminDeleteThread(uuid: string) {
  return request<{ message: string }>(`/admin/threads/${uuid}`, { method: "DELETE" });
}

export function adminGetResponds() {
  return request<AdminRespond[]>("/admin/responds");
}

export function adminDeleteRespond(id: number) {
  return request<{ message: string }>(`/admin/responds/${id}`, { method: "DELETE" });
}

export function adminGetComments() {
  return request<AdminComment[]>("/admin/comments");
}

export function adminDeleteComment(id: number) {
  return request<{ message: string }>(`/admin/comments/${id}`, { method: "DELETE" });
}
