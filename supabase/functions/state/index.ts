import { adminClient, validateToken } from '../_shared/db.ts'
import { jsonResponse, optionsResponse } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse()

  const auth = await validateToken(req)
  if (!auth.ok) return jsonResponse({ error: auth.message }, auth.status)

  const supabase = adminClient()

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('schedule_state')
      .select('data, version, updated_at')
      .eq('id', 1)
      .single()

    if (error) return jsonResponse({ error: error.message }, 500)
    return jsonResponse({
      data: data.data,
      version: data.version,
      updatedAt: data.updated_at,
    })
  }

  if (req.method === 'PUT') {
    let body: { data?: unknown; version?: number; summary?: string }
    try {
      body = await req.json()
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400)
    }

    if (!body.data || typeof body.data !== 'object') {
      return jsonResponse({ error: 'Missing data' }, 400)
    }

    const { data: current, error: readErr } = await supabase
      .from('schedule_state')
      .select('version')
      .eq('id', 1)
      .single()

    if (readErr) return jsonResponse({ error: readErr.message }, 500)

    if (
      body.version !== undefined &&
      body.version !== current.version
    ) {
      return jsonResponse(
        { error: 'Conflict: schedule was updated elsewhere', version: current.version },
        409
      )
    }

    const nextVersion = current.version + 1
    const summary = body.summary?.slice(0, 200) ?? 'Schedule updated'

    const { error: auditErr } = await supabase.from('audit_log').insert({
      action: 'update',
      summary,
      snapshot: body.data,
    })
    if (auditErr) return jsonResponse({ error: auditErr.message }, 500)

    const { data: updated, error: writeErr } = await supabase
      .from('schedule_state')
      .update({
        data: body.data,
        version: nextVersion,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
      .select('version, updated_at')
      .single()

    if (writeErr) return jsonResponse({ error: writeErr.message }, 500)

    return jsonResponse({
      version: updated.version,
      updatedAt: updated.updated_at,
    })
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
})
