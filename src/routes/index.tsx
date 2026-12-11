import { createFileRoute } from '@tanstack/react-router'
import { Hero } from '~/components/Hero'
import { MapSection } from '~/components/MapSection'
import { GarageStrip } from '~/components/GarageStrip'
import { EventsSection } from '~/components/EventsSection'
import { ShopSection } from '~/components/ShopSection'
import { Footer } from '~/components/Footer'
import { imageSrcSet } from '~/components/Picture'
import { SITE_DESCRIPTION, eventLd, organizationLd, pageHead, upcomingForLd, websiteLd } from '~/lib/seo'

const HERO_PHOTO = '/images/hero-bg.jpg'

export const Route = createFileRoute('/')({
  head: () => {
    const head = pageHead({
      title: 'Midnight Crew Livno · car meetovi i noćni cruise',
      description: SITE_DESCRIPTION,
      path: '/',
      card: 'site',
      // The root route sets the preview card, so shared ?e= / ?p= links still preview that event or product.
      og: false,
      ld: [organizationLd(), websiteLd(), ...upcomingForLd().map(eventLd)],
    })
    const srcSet = imageSrcSet(HERO_PHOTO, 'avif')
    // The hero photo is the largest thing on screen: start loading it with the HTML.
    const preload = srcSet ? [{ rel: 'preload', as: 'image', type: 'image/avif', imageSrcSet: srcSet, imageSizes: '100vw', fetchPriority: 'high' as const }] : []
    return { ...head, links: [...head.links, ...preload] }
  },
  component: Home,
})

function Home() {
  return (
    <div className="overflow-x-clip bg-ink">
      <main>
        <Hero />
        <MapSection />
        <GarageStrip />
        <EventsSection />
        <ShopSection />
      </main>
      <Footer />
    </div>
  )
}
