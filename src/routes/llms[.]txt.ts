import { createFileRoute } from '@tanstack/react-router'
import { INSTAGRAM_URL, PRODUCTS, SITE_URL, upcomingEvents } from '~/lib/data'
import { SITE_DESCRIPTION } from '~/lib/seo'

// A plain-text summary for AI assistants and agents (https://llmstxt.org).
function llmsTxt() {
  const events = upcomingEvents()
    .map((e) => `- [${e.title}](${SITE_URL}/?e=${e.id}): ${e.weekday} ${e.date} u ${e.time}, ${e.place}. ${e.tag}.`)
    .join('\n')
  const products = PRODUCTS.map((p) => `- [${p.name}](${SITE_URL}/shop/${p.id}): ${p.price} KM. ${p.blurb}`).join('\n')
  return `# Midnight Crew

> ${SITE_DESCRIPTION}

## Stranice

- [Naslovnica](${SITE_URL}/): sljedeći meet, karta mjesta na kojima smo bili, događaji i shop
- [Garaža](${SITE_URL}/garaza): auti članova ekipe s Instagram profilima vlasnika
- [Shop](${SITE_URL}/shop): merch ekipe, plaćanje pouzećem, dostava po BiH
- [Kalendar meetova](${SITE_URL}/calendar.ics): iCalendar pretplata na sve meetove
- [Instagram](${INSTAGRAM_URL}): najave, slike i točne lokacije

## Sljedeći meetovi

${events}

## Shop

${products}
`
}

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: () => new Response(llmsTxt(), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } }),
    },
  },
})
