import { createFileRoute } from '@tanstack/react-router'
import { INSTAGRAM_URL, SITE_URL } from '~/lib/data'

// RFC 9116: where to report a security problem with the site. Expires a year after each build.
const expires = new Date(Date.parse(__BUILD_DATE__) + 365 * 864e5).toISOString()

export const Route = createFileRoute('/.well-known/security.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(`Contact: ${INSTAGRAM_URL}\nExpires: ${expires}\nPreferred-Languages: hr, en\nCanonical: ${SITE_URL}/.well-known/security.txt\n`, {
          headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' },
        }),
    },
  },
})
