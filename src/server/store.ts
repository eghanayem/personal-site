import { env } from 'cloudflare:workers'

// Small values that outlive a visit, each saved with the time. The callers decide how old is too old,
// and keep showing the last good value when a service is down. See docs/architecture.md.

export async function read<T>(key: string): Promise<{ value: T; saved: number } | null> {
  const row = await env.DB.prepare('SELECT value, saved FROM store WHERE key = ?').bind(key).first<{ value: string; saved: number }>()
  return row && { value: JSON.parse(row.value) as T, saved: row.saved }
}

export async function write(key: string, value: unknown) {
  await env.DB.prepare(
    'INSERT INTO store (key, value, saved) VALUES (?1, ?2, ?3) ON CONFLICT (key) DO UPDATE SET value = ?2, saved = ?3',
  ).bind(key, JSON.stringify(value), Date.now()).run()
}

export const forget = (key: string) => env.DB.prepare('DELETE FROM store WHERE key = ?').bind(key).run()
