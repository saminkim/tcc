import { adminClient } from '../_shared/db.ts'
import { corsHeaders, jsonResponse, optionsResponse } from '../_shared/cors.ts'

const SESSION_DAYS = 30

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse()

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const appPassword = Deno.env.get('APP_PASSWORD')
  if (!appPassword) {
    return jsonResponse({ error: 'Server not configured' }, 500)
  }

  let body: { password?: string }
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400)
  }

  if (!body.password || body.password !== appPassword) {
    return jsonResponse({ error: 'Incorrect password' }, 401)
  }

  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + SESSION_DAYS)

  const supabase = adminClient()
  const { data, error } = await supabase
    .from('sessions')
    .insert({ expires_at: expiresAt.toISOString() })
    .select('token')
    .single()

  if (error || !data) {
    return jsonResponse({ error: 'Could not create session' }, 500)
  }

  return jsonResponse({
    token: data.token,
    expiresAt: expiresAt.toISOString(),
  })
})
