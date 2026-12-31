import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, type ReactNode } from 'react'
import { Footer } from '../components/Footer'
import { Lost } from '../components/Lost'
import { Picture } from '../components/Picture'
import { SoundButton } from '../components/SoundButton'
import { ThemeButton } from '../components/ThemeButton'
import styles from '../styles.css?url'

// Runs before anything is drawn: picks day or night so the page never flashes the wrong one,
// and covers the page with the skyline when arriving from the channel menu.
// If something goes wrong with that arrival, the page is uncovered after 4 seconds anyway.
const FIRST = `(function(){var d=document.documentElement,s=null;try{s=localStorage.getItem('theme')}catch(e){}
d.dataset.theme=s||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'day');
if(location.hash==='#arrive'){d.classList.add('arriving');setTimeout(function(){d.classList.remove('arriving')},4000)}})()`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width,initial-scale=1' },
      { title: 'elias ghanayem' },
      { name: 'description', content: 'elias ghanayem, computer science student at the university of illinois urbana-champaign' },
      { property: 'og:title', content: 'elias ghanayem' },
      { property: 'og:description', content: 'computer science student at the university of illinois urbana-champaign' },
      { property: 'og:type', content: 'website' },
    ],
    links: [
      { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
      { rel: 'alternate', type: 'application/rss+xml', title: 'elias ghanayem', href: '/rss.xml' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Funnel+Sans:ital,wght@0,400;0,500;0,600;0,800;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&display=swap',
      },
      { rel: 'stylesheet', href: styles },
    ],
    scripts: [{ children: FIRST }],
  }),
  shellComponent: Shell,
  component: Site,
  notFoundComponent: Lost,
})

function Shell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

const TABS = [
  { to: '/home', name: 'home' },
  { to: '/projects', name: 'projects' },
  { to: '/writing', name: 'writing' },
  { to: '/outside', name: 'outside cs' },
] as const

function Site() {
  // The page that has finished loading, not the one just clicked, so the animation waits for the new words
  const path = useRouterState({ select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname })
  const first = useRef(path) // the page you land on doesn't animate, only the ones you switch to
  useEffect(() => {
    if (path !== first.current) first.current = ''
  }, [path])

  return (
    <div className="page">
      <header>
        <h1>elias ghanayem</h1>
        <nav aria-label="main">
          <SoundButton />
          {TABS.map((tab) => (
            <Link key={tab.to} to={tab.to} resetScroll={false}>
              {tab.name}
            </Link>
          ))}
          <ThemeButton />
        </nav>
      </header>
      <Picture />
      <main>
        <section key={path} className={path === first.current ? undefined : 'enter'}>
          <Outlet />
        </section>
      </main>
      <Footer />
    </div>
  )
}
