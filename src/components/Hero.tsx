import { Link } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { INSTAGRAM_URL, PRODUCTS, SETTINGS, TOTAL_KM, formatKm, plural, upcomingEvents } from '~/lib/data'
import { useCountdown } from '~/lib/useCountdown'
import { Header } from './Header'
import { Map3DCard } from './Map3DCard'
import { Credit, PadPrompt, Place } from './ui'
import { Picture } from './Picture'

/**
 * Grid cell for a slanted tile. The outer element handles the grid span and
 * the reveal animation; the inner element is the tile itself (hover effect).
 * Below xl every tile is skewed on its own; at xl the whole grid is skewed
 * once instead, so tiles of different heights keep parallel, even gaps.
 */
function Tile({ i, className = '', children }: { i: number; className?: string; children: ReactNode }) {
  return (
    <div data-reveal="" style={{ '--i': i } as CSSProperties} className={className}>
      {children}
    </div>
  )
}

const TILE = 'fh-hover block h-full -skew-x-6 xl:skew-x-0'

/** tan(6°): how far a -skew-x-6 tile edge leans per pixel of height. */
const SLANT = Math.tan((6 * Math.PI) / 180)

/**
 * Text block for a slanted tile whose lines follow the slanted sides. It is unskewed
 * around its centre, so its edges sit inside the tile at the top and outside it at
 * the bottom. Two floats shaped as triangles (full block height) push each line in
 * by the lean at its height, and the side padding takes off what the floats add, so
 * every line keeps the same gap to the slanted edge.
 */
function SlantText({ className, gap = 26, children }: { className: string; gap?: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ h: 0, top: 0 })
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const h = el.clientHeight
      const top = parseFloat(getComputedStyle(el).paddingTop)
      setSize((old) => (Math.abs(old.h - h) > 1 || old.top !== top ? { h, top } : old))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fh = Math.max(0, size.h - size.top)
  const float = { height: fh, width: fh * SLANT }
  const side = size.h ? Math.max(0, gap - (size.h / 2) * SLANT) : gap
  return (
    <div ref={box} className={className} style={{ paddingLeft: side, paddingRight: side }}>
      <span aria-hidden="true" className="float-left [shape-outside:polygon(0_0,100%_0,0_100%)]" style={float} />
      <span aria-hidden="true" className="float-right [shape-outside:polygon(100%_0,100%_100%,0_100%)]" style={float} />
      {children}
    </div>
  )
}
const TILE_INNER = 'absolute inset-0 skew-x-6'

/**
 * Countdown text where each character is its own element keyed by position
 * and value, so only the digit that actually changed plays the tick animation.
 */
function Digits({ value }: { value: string }) {
  return (
    <>
      {value.split('').map((ch, i) =>
        ch === ':' ? (
          <span key={i}>:</span>
        ) : (
          <span key={`${i}-${ch}`} className="inline-block animate-[tick_.4s_ease-out]">
            {ch}
          </span>
        ),
      )}
    </>
  )
}

/**
 * Scroll progress through the hero (0 at the top, 1 once it has scrolled
 * away), written to --hp on the section so CSS can drive the parallax.
 */
function useHeroScroll() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, el.offsetHeight)))
      if (p === last) return
      last = p
      el.style.setProperty('--hp', p.toFixed(4))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return ref
}

export function Hero() {
  const [next, featured = next] = upcomingEvents()
  const cd = useCountdown(next.iso)
  const ref = useHeroScroll()

  return (
    <section
      ref={ref}
      id="top"
      className="relative min-h-svh overflow-hidden pb-10 xl:h-[max(100svh,800px)] xl:min-h-0 xl:pb-0 [--top:max(150px,calc(50%-255px))]"
    >
      {/* Background photo: drifts down at a fraction of the scroll speed */}
      <div className="hero-bg absolute inset-0 overflow-hidden">
        <Picture
          src="/images/hero-bg.jpg"
          sizes="100vw"
          alt=""
          className="size-full animate-[hero-zoom_14s_ease-out_both] object-cover"
          fetchPriority="high"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(20,16,28,.75),rgba(20,16,28,.1)_55%,rgba(20,16,28,.5))]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <Header overlay />
      <h1 className="sr-only">Midnight Crew: car meet ekipa iz Livna, noćni meetovi i cruise</h1>

      {/* Tile grid */}
      <div className="hero-fade relative z-[1] grid grid-cols-1 gap-3 px-7 pt-2 md:grid-cols-2 md:px-(--gutter) xl:absolute xl:top-(--top) xl:left-(--gutter) xl:-skew-x-6 xl:grid-cols-[380px_220px_220px] xl:grid-rows-[250px_170px_170px] xl:p-0">
        {/* Next event + countdown */}
        <Tile i={0} className="h-[340px] md:col-span-2 xl:col-span-1 xl:row-span-2 xl:h-auto">
          <Link
            to="."
            search={(s) => ({ ...s, e: next.id })}
            resetScroll={false}
            className={`${TILE} bg-pink shadow-[inset_0_0_0_4px_#fff]`}
          >
            <div className={`${TILE_INNER} flex flex-col justify-between px-8 py-[26px] md:px-[34px]`}>
              <div>
                <div className="text-lg font-bold tracking-[.12em] uppercase">Sljedeći događaj</div>
                <div
                  className={`mt-2.5 line-clamp-3 leading-[.88] font-extrabold text-balance uppercase italic ${
                    next.title.length > 16 ? 'text-[44px] md:text-[52px]' : 'text-[52px] md:text-[64px]'
                  }`}
                >
                  {next.title}
                </div>
              </div>
              <div>
                <div
                  className="font-mono text-[40px] leading-none tabular-nums md:text-[50px]"
                  aria-label="Odbrojavanje do sljedećeg okupljanja"
                >
                  <Digits value={`${cd.d}:${cd.h}:${cd.m}:${cd.s}`} />
                </div>
                <div className="mt-2 truncate text-lg font-bold tracking-[.06em] uppercase">
                  {next.weekday} {next.date} · {next.time} · <Place name={next.place} />
                </div>
              </div>
            </div>
          </Link>
        </Tile>

        {/* Gallery tile */}
        <Tile i={1} className="h-[200px] xl:h-auto">
          <a id="galerija" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={`${TILE} group scroll-mt-6 bg-[#222]`}>
            <div className="absolute inset-y-0 -inset-x-[30px] skew-x-6">
              <Picture
                src="/images/galerija.jpg"
                sizes="(min-width: 1280px) 280px, (min-width: 768px) 50vw, 100vw"
                alt="Auto u magli, noćna fotografija"
                className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(0,0,0,.8),transparent)] px-[22px] py-3 text-[28px] font-extrabold uppercase italic">
              <span className="inline-block skew-x-6">Galerija</span>
            </div>
          </a>
        </Tile>

        {/* Km driven */}
        <Tile i={2} className="h-[200px] xl:h-auto">
          <Link to="/" hash="karta" className={`${TILE} bg-lime text-ink`}>
            <div className={`${TILE_INNER} flex flex-col justify-between px-6 py-5`}>
              <div className="text-base font-bold tracking-[.12em] uppercase">Prijeđeno</div>
              <div>
                <div className="text-[72px] leading-[.85] font-extrabold italic">{formatKm(TOTAL_KM)}</div>
                <div className="text-[22px] font-extrabold uppercase italic">km</div>
              </div>
            </div>
          </Link>
        </Tile>

        {/* About the club: blank lines in the CMS text start a new paragraph, the last one is the tagline */}
        <Tile i={3} className="md:col-span-2 xl:row-span-2 xl:h-auto">
          <div className="relative h-full -skew-x-6 bg-ink/80 shadow-[inset_0_0_0_2px_rgba(255,255,255,.2)] xl:skew-x-0">
            <SlantText className="skew-x-6 py-6 xl:absolute xl:inset-0 xl:py-[18px]">
              <div className="inline-block -skew-x-12 bg-cyan px-2.5 py-0.5 text-sm font-extrabold tracking-[.12em] text-ink uppercase">
                <span className="inline-block skew-x-12">O nama</span>
              </div>
              {SETTINGS.rules.split(/\n\s*\n/).map((para, i, all) =>
                i === all.length - 1 && all.length > 1 ? (
                  <p key={i} className="mt-5 border-l-4 border-pink pl-3 text-xl leading-tight font-extrabold uppercase italic xl:mt-4 xl:text-lg">
                    {para}
                  </p>
                ) : (
                  <p key={i} className="mt-4 text-[17px] leading-relaxed font-medium text-soft xl:mt-3 xl:text-[15.5px] xl:leading-[1.6]">
                    {para}
                  </p>
                ),
              )}
            </SlantText>
          </div>
        </Tile>

        {/* Shop */}
        <Tile i={4} className="h-[170px] md:col-span-2 xl:col-span-1 xl:col-start-1 xl:row-start-3 xl:h-auto">
          <Link to="/shop" className={`${TILE} bg-cyan text-ink`}>
            <div className={`${TILE_INNER} flex items-end justify-between px-[30px] py-[18px]`}>
              <span className="text-[40px] leading-[.9] font-extrabold uppercase italic">Shop</span>
              <span className="text-lg font-bold">{PRODUCTS.length} {plural(PRODUCTS.length, 'artikal', 'artikla', 'artikala')}</span>
            </div>
          </Link>
        </Tile>
      </div>

      {/* Unlocked event */}
      <div className="hero-fade relative z-[1] mx-5 mt-6 md:mx-(--gutter) xl:absolute xl:top-(--top) xl:right-(--gutter) xl:m-0 xl:w-[320px]">
        <div data-reveal="right" style={{ '--i': 3 } as CSSProperties}>
          <Map3DCard event={featured} />
        </div>
      </div>

      {/* Button prompts: click or press A / B / X */}
      <div className="hero-fade relative z-[1] hidden justify-end gap-3 md:px-(--gutter) pt-6 pb-2 text-xl font-bold uppercase md:flex xl:absolute xl:inset-x-(--gutter) xl:bottom-[26px] xl:p-0">
        <PadPrompt pad="a" to="/" hash="dogadaji">
          Odaberi
        </PadPrompt>
        <PadPrompt pad="b" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Natrag
        </PadPrompt>
        <PadPrompt pad="x" to="/" hash="karta">
          Karta
        </PadPrompt>
      </div>

      <Credit
        name="Samuele Errico Piccarini"
        href="https://unsplash.com/@samuele_piccarini"
        className="hero-fade absolute bottom-2 left-3 z-[1] hidden xl:block"
      />
    </section>
  )
}
