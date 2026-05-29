import { format } from 'date-fns'
import { useCallback, useEffect, useState } from 'react'
import type { AppState } from '../types'
import { fetchAuditLog, restoreAudit, type AuditEntry } from '../lib/api'

interface BackupHistoryProps {
  onRestored: (data: AppState, version: number) => void
}

export function BackupHistory({ onRestored }: BackupHistoryProps) {
  const [open, setOpen] = useState(false)
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [restoringId, setRestoringId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { entries: list } = await fetchAuditLog()
      setEntries(list)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load history')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open) load()
  }, [open, load])

  async function handleRestore(id: number) {
    if (!confirm('Restore this backup? Current schedule will be replaced.')) return
    setRestoringId(id)
    setError(null)
    try {
      const result = await restoreAudit(id)
      onRestored(result.data as AppState, result.version)
      setOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Restore failed')
    } finally {
      setRestoringId(null)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-28 left-4 z-30 rounded-full border border-border bg-white/95 px-4 py-2.5 text-sm font-medium text-sage-dark shadow-lg backdrop-blur-md transition hover:border-sage/40 hover:bg-sage/10"
      >
        History
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 sm:items-center"
          role="dialog"
          aria-label="Schedule history and backups"
        >
          <div className="max-h-[80dvh] w-full max-w-md overflow-hidden rounded-2xl border border-border bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="font-serif text-lg font-medium text-sage-dark">
                History &amp; backups
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-muted hover:bg-warm"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="scrollbar-thin max-h-[60dvh] overflow-y-auto p-4">
              {loading && <p className="text-sm text-muted">Loading…</p>}
              {error && <p className="text-sm text-terracotta">{error}</p>}
              {!loading && entries.length === 0 && (
                <p className="text-sm text-muted">No history yet.</p>
              )}
              <ul className="space-y-2">
                {entries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-border bg-cream/40 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">
                        {entry.summary ?? entry.action}
                      </p>
                      <p className="text-[11px] text-muted">
                        {format(new Date(entry.created_at), 'd MMM yyyy, HH:mm')}
                        {entry.action === 'restore' && ' · restore'}
                      </p>
                    </div>
                    {entry.action === 'update' && (
                      <button
                        type="button"
                        disabled={restoringId !== null}
                        onClick={() => handleRestore(entry.id)}
                        className="shrink-0 rounded-lg bg-sage/15 px-2.5 py-1 text-xs font-medium text-sage-dark hover:bg-sage/25 disabled:opacity-50"
                      >
                        {restoringId === entry.id ? '…' : 'Restore'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
