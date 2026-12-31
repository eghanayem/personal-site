import { readFileSync, readdirSync } from 'node:fs'
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'

/** A real SQLite database in memory with the site's own migrations, wearing the parts of Cloudflare D1 that the site uses */
export function fakeD1() {
  const sqlite = new DatabaseSync(':memory:')
  for (const file of readdirSync('migrations').sort()) sqlite.exec(readFileSync(`migrations/${file}`, 'utf8'))
  const prepare = (sql: string) => {
    let values: SQLInputValue[] = []
    const statement = {
      bind: (...given: SQLInputValue[]) => { values = given; return statement },
      first: async () => sqlite.prepare(sql).get(...values) ?? null,
      all: async () => ({ results: sqlite.prepare(sql).all(...values) }),
      run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...values).changes) } }),
    }
    return statement
  }
  return { sqlite, prepare, batch: async (list: { run: () => Promise<unknown> }[]) => { for (const one of list) await one.run() } }
}
