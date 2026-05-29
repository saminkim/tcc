import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

export function adminClient() {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
}

export async function validateToken(
  req: Request
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const token =
    req.headers.get('x-app-token') ??
    req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')

  if (!token) {
    return { ok: false, status: 401, message: 'Missing session token' }
  }

  const supabase = adminClient()
  const { data, error } = await supabase
    .from('sessions')
    .select('token')
    .eq('token', token)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()

  if (error || !data) {
    return { ok: false, status: 401, message: 'Invalid or expired session' }
  }

  return { ok: true }
}
