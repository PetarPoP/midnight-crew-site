import { createFileRoute } from '@tanstack/react-router'
import { CMS_URL } from '~/lib/data'

// The CMS is its own Worker (midnight-crew-cms). /admin on the site leads there.
export const Route = createFileRoute('/admin/$')({
  server: {
    handlers: {
      GET: () => new Response(null, { status: 302, headers: { location: `${CMS_URL}/admin`, 'x-robots-tag': 'noindex' } }),
    },
  },
})
