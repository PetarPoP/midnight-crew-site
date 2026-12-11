import { Link, createFileRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Footer } from '~/components/Footer'
import { Header } from '~/components/Header'
import { INSTAGRAM_URL, SETTINGS } from '~/lib/data'
import { breadcrumbLd, pageHead } from '~/lib/seo'

export const Route = createFileRoute('/privatnost')({
  head: () =>
    pageHead({
      title: 'Privatnost i podaci · Midnight Crew Livno',
      description:
        'Koje podatke stranica Midnight Crewa sprema kad naručiš iz shopa, javiš dolazak na meet ili prijaviš auto u garažu, i kako zatražiti brisanje.',
      path: '/privatnost',
      card: 'site',
      ld: [
        breadcrumbLd([
          { name: 'Naslovnica', path: '/' },
          { name: 'Privatnost', path: '/privatnost' },
        ]),
      ],
    }),
  component: PrivacyPage,
})

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-[32px] leading-none font-extrabold uppercase italic md:text-[40px]">{title}</h2>
      <div className="mt-3 space-y-3 text-lg leading-relaxed text-soft">{children}</div>
    </section>
  )
}

function PrivacyPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ink">
      <Header />
      <main className="max-w-3xl px-5 pt-8 pb-20 md:px-(--gutter) md:pt-12">
        <Link to="/" className="font-mono text-sm tracking-[.08em] text-lime uppercase hover:underline md:text-base">
          ← Natrag na naslovnicu
        </Link>
        <h1 className="mt-1 text-[52px] leading-[.85] font-extrabold uppercase italic md:text-[72px]">Privatnost</h1>
        <p className="mt-5 text-lg leading-relaxed text-soft">
          Stranicu vodi Midnight Crew, automobilski klub iz Livna. Spremamo samo ono što nam treba da bi shop, prijave dolaska i garaža radili. Nema
          oglasa, praćenja ni kolačića za analitiku.
        </p>

        <Section title="Narudžbe iz shopa">
          <p>
            Kad naručiš, spremamo ime, prezime, broj telefona, adresu za dostavu, napomenu i artikle iz košarice. Koristimo ih samo da te nazovemo
            oko narudžbe i pošaljemo paket pouzećem; adresa ide i dostavnoj službi koja nosi paket.
          </p>
        </Section>

        <Section title="Dolazim na meet">
          <p>
            Kad stisneš "Dolazim", spremamo nasumičnu oznaku tvog preglednika i sažetak (hash) IP adrese, da bi se dolazak mogao poništiti i da netko
            ne bi lažno napuhao broj. Ime i druge podatke o tebi ne tražimo.
          </p>
        </Section>

        <Section title="Prijava auta u garažu">
          <p>
            Obrazac "Tvoj auto? Javi se" sprema ime, Instagram, auto i poruku koju upišeš, te sažetak IP adrese protiv spama. Poruka stiže ekipi
            mailom ili na Telegram.
          </p>
        </Section>

        <Section title="Što ostaje u tvom pregledniku">
          <p>
            Košarica i popis meetova na koje dolaziš pamte se samo u tvom pregledniku (localStorage), da ne nestanu kad osvježiš stranicu. Obrišeš ih
            brisanjem podataka stranice u pregledniku.
          </p>
        </Section>

        <Section title="Vanjske usluge">
          <p>
            Stranica radi na Cloudflareu. Karte se učitavaju s OpenFreeMapa (podaci © OpenStreetMap), pa njihov poslužitelj vidi tvoju IP adresu
            dok gledaš kartu. Linkovi na Instagram i Google Maps otvaraju te stranice, s njihovim pravilima privatnosti.
          </p>
        </Section>

        <Section title="Brisanje podataka">
          <p>
            Za uvid u svoje podatke ili brisanje javi nam se na Instagramu{' '}
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-lime hover:underline">
              @{SETTINGS.instagram_handle}
            </a>
            .
          </p>
        </Section>
      </main>
      <Footer />
    </div>
  )
}
