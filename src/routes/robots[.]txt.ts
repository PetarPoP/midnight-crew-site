import { createFileRoute } from '@tanstack/react-router'
import { SITE_URL } from '~/lib/data'

// Everything is open to crawlers except the CMS redirect and server functions.
const ROBOTS = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /_serverFn/

Sitemap: ${SITE_URL}/sitemap.xml
`

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => new Response(ROBOTS, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' } }),
    },
  },
})
