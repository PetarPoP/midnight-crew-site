import { createFileRoute } from '@tanstack/react-router'
import { PRODUCTS, SITE_URL } from '~/lib/data'

// Every indexable page, for Google Search Console and Bing Webmaster Tools.
// Event and product quick views (?e=, ?p=) are the same pages and are left out.
const PAGES = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/garaza', priority: '0.8', changefreq: 'weekly' },
  { path: '/shop', priority: '0.8', changefreq: 'weekly' },
  ...PRODUCTS.map((p) => ({ path: `/shop/${p.id}`, priority: '0.6', changefreq: 'monthly' })),
  { path: '/privatnost', priority: '0.2', changefreq: 'yearly' },
]

function sitemapXml() {
  const urls = PAGES.map(
    (p) => `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${__BUILD_DATE__}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => new Response(sitemapXml(), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } }),
    },
  },
})
