import type { AppState } from '../types'

const TOKEN_KEY = 'tcc-token'

export function isCloudConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  )
}

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

export interface AuditEntry {
  id: number
  created_at: string
  action: string
  summary: string | null
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const base = import.meta.env.VITE_SUPABASE_URL as string
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: anon,
    Authorization: `Bearer ${anon}`,
  }
  if (options.auth !== false) {
    const token = getToken()
    if (!token) throw new Error('Not signed in')
    headers['x-app-token'] = token
  }

  const res = await fetch(`${base}/functions/v1/${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string, string>) },
  })

  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(body.error ?? `Request failed (${res.status})`)
  }
  return body as T
}

export async function signIn(password: string): Promise<void> {
  const { token } = await request<{ token: string }>('auth', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ password }),
  })
  setToken(token)
}

export async function fetchSchedule(): Promise<{
  data: AppState
  version: number
  updatedAt: string
}> {
  return request('state', { method: 'GET' })
}

export async function saveSchedule(
  data: AppState,
  version: number,
  summary?: string
): Promise<{ version: number; updatedAt: string }> {
  return request('state', {
    method: 'PUT',
    body: JSON.stringify({ data, version, summary }),
  })
}

export async function fetchAuditLog(): Promise<{ entries: AuditEntry[] }> {
  return request('audit', { method: 'GET' })
}

export async function restoreAudit(auditId: number): Promise<{
  data: AppState
  version: number
  updatedAt: string
}> {
  return request('audit', {
    method: 'POST',
    body: JSON.stringify({ auditId }),
  })
}
