import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import '@fontsource/barlow-condensed/500.css'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/barlow-condensed/800.css'
import '@fontsource/barlow-condensed/800-italic.css'
import '@fontsource/share-tech-mono/400.css'
import appCss from '~/styles.css?url'
import { CartProvider } from '~/lib/cart'
import { useGameKeys } from '~/lib/useGameKeys'
import { RevealObserver } from '~/components/RevealObserver'
import { CartToast } from '~/components/CartToast'
import { GarageDoorProvider } from '~/components/GarageDoor'
import { Header } from '~/components/Header'
import { QuickViews } from '~/components/overlay/QuickViews'
import { eventById, productById, splitPlace } from '~/lib/data'
import { SITE_DESCRIPTION, SITE_NAME, ogMeta } from '~/lib/seo'

type OverlaySearch = { p?: string; e?: string }

export const Route = createRootRoute({
  // ?p=<product> / ?e=<event> open a quick view on top of any page.
  validateSearch: (s: Record<string, unknown>): OverlaySearch => ({
    p: typeof s.p === 'string' && productById(s.p) ? s.p : undefined,
    e: typeof s.e === 'string' && eventById(s.e) ? s.e : undefined,
  }),
  head: ({ match }) => ({
    meta: [
      ...shareMeta(match.search),
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Midnight Crew Livno · car meetovi i noćni cruise' },
      { name: 'description', content: SITE_DESCRIPTION },
      { name: 'theme-color', content: '#14101c' },
      { name: 'application-name', content: SITE_NAME },
      { name: 'apple-mobile-web-app-title', content: SITE_NAME },
      { name: 'robots', content: 'index, follow, max-image-preview:large' },
      // Search Console and Bing Webmaster Tools ownership checks (build variables, see .env.example).
      ...(import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION ? [{ name: 'google-site-verification', content: import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION }] : []),
      ...(import.meta.env.PUBLIC_BING_SITE_VERIFICATION ? [{ name: 'msvalidate.01', content: import.meta.env.PUBLIC_BING_SITE_VERIFICATION }] : []),
      // An unknown address renders the root's NotFound; later entries win over the defaults above.
      ...(match._notFound ? [{ title: 'Stranica ne postoji · Midnight Crew' }, { name: 'robots', content: 'noindex' }] : []),
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
      { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
    ],
    // Flag JS before first paint so scroll-reveal elements start hidden
    // (without JS the page simply shows everything).
    scripts: [
      {
        children:
          "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('reveal-ready')",
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <main className="min-h-screen bg-ink">
      <Header />
      <div className="px-5 py-20 md:px-(--gutter)">
        <h1 className="text-6xl font-extrabold uppercase italic">Nema te stranice</h1>
        <Link to="/" className="fh-wipe mt-6 inline-flex items-center gap-2 px-3 py-1.5 text-xl font-extrabold uppercase italic">
          <ArrowLeft size={20} strokeWidth={3} aria-hidden="true" /> Natrag na naslovnicu
        </Link>
      </div>
    </main>
  )
}

/** Link-preview tags; a shared event (?e=) or product (?p=) link previews that item. */
function shareMeta(search: OverlaySearch) {
  const ev = search.e ? eventById(search.e) : undefined
  if (ev) {
    return ogMeta({
      title: `${ev.title} · ${ev.weekday} ${ev.date} ${ev.time}`,
      description: `${splitPlace(ev.place).join(' → ')}. ${ev.description}`.trim(),
      card: `event-${ev.id}`,
      path: `/?e=${ev.id}`,
    })
  }
  const p = search.p ? productById(search.p) : undefined
  if (p) {
    return ogMeta({ title: `${p.name} · ${p.price} KM · Midnight Crew`, description: p.blurb, card: `product-${p.id}`, path: `/shop/${p.id}` })
  }
  return ogMeta({ title: 'Midnight Crew Livno · car meetovi i noćni cruise', description: SITE_DESCRIPTION, card: 'site' })
}

function RootComponent() {
  useGameKeys()
  return (
    <RootDocument>
      <CartProvider>
        <GarageDoorProvider>
          <Outlet />
          <QuickViews />
          <CartToast />
        </GarageDoorProvider>
      </CartProvider>
      <RevealObserver />
    </RootDocument>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="hr" suppressHydrationWarning>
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
