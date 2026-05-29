import { adminClient, validateToken } from '../_shared/db.ts'
import { jsonResponse, optionsResponse } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse()

  const auth = await validateToken(req)
  if (!auth.ok) return jsonResponse({ error: auth.message }, auth.status)

  const supabase = adminClient()

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('audit_log')
      .select('id, created_at, action, summary')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) return jsonResponse({ error: error.message }, 500)
    return jsonResponse({ entries: data })
  }

  if (req.method === 'POST') {
    let body: { auditId?: number }
    try {
      body = await req.json()
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400)
    }

    if (!body.auditId) {
      return jsonResponse({ error: 'Missing auditId' }, 400)
    }

    const { data: entry, error: readErr } = await supabase
      .from('audit_log')
      .select('snapshot, summary, created_at')
      .eq('id', body.auditId)
      .single()

    if (readErr || !entry) {
      return jsonResponse({ error: 'Backup not found' }, 404)
    }

    const { data: current } = await supabase
      .from('schedule_state')
      .select('version')
      .eq('id', 1)
      .single()

    const nextVersion = (current?.version ?? 0) + 1
    const summary = `Restored backup from ${entry.created_at}`

    await supabase.from('audit_log').insert({
      action: 'restore',
      summary,
      snapshot: entry.snapshot,
    })

    const { data: updated, error: writeErr } = await supabase
      .from('schedule_state')
      .update({
        data: entry.snapshot,
        version: nextVersion,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
      .select('version, updated_at')
      .single()

    if (writeErr) return jsonResponse({ error: writeErr.message }, 500)

    return jsonResponse({
      data: entry.snapshot,
      version: updated.version,
      updatedAt: updated.updated_at,
    })
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
})
