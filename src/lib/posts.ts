import { marked } from 'marked'

// Every .md file in /posts is a post. Files in /posts/drafts are never sent to visitors. The top of each file looks like this:
// ---
// title: my first post
// date: 2027-01-15
// summary: one sentence
// ---
const files = import.meta.glob<string>('../../posts/*.md', { query: '?raw', import: 'default', eager: true })

export type Post = { slug: string; title: string; date: string; summary: string; body: string }

export const posts: Post[] = Object.entries(files)
  .map(([path, text]) => {
    // Splits the lines between the two --- from the rest. Without them, the whole file is the post.
    const [, top = '', body = text] = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? []
    const get = (key: string) => top.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim() ?? ''
    const slug = path.split('/').pop()!.replace(/\.md$/, '')
    return { slug, title: get('title') || slug, date: get('date'), summary: get('summary'), body }
  })
  .filter((p) => p.date) // a post without a date is a draft
  .sort((a, b) => b.date.localeCompare(a.date))

export const toHtml = (post: Post) => marked.parse(post.body, { async: false })
// Noon in UTC is the same day everywhere in the US, so a date never shows up as the day before
export const longDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).toLowerCase()
