import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { motionOK } from '../lib/fx'
import type { CSSProperties } from 'react'

type Look = { src: string; pos: string; dim: number; ar: number; filter?: string }

const AYANO_DARK: Look = { src: '/bg/ayano-dark.webp', pos: '50% 20%', dim: 0.55, ar: 0.562 }
const AYANO_RED: Look = { src: '/bg/ayano-red.webp', pos: '50% 25%', dim: 0.7, ar: 0.703 }
const AIZEN: Look = { src: '/bg/aizen.webp', pos: '50% 30%', dim: 0.78, ar: 0.559 }
const LELOUCH: Look = { src: '/bg/lelouch.webp', pos: '50% 35%', dim: 0.78, ar: 0.562 }
const TEA: Look = { src: '/bg/mentalist.webp', pos: '50% 20%', dim: 0.8, ar: 0.667, filter: 'grayscale(1) contrast(1.1)' }

const AIZEN_CLOSE: Look = { src: '/bg/aizen-close.webp', pos: '50% 25%', dim: 0.7, ar: 0.563 }
const PUPPET: Look = { src: '/bg/puppet.webp', pos: '50% 40%', dim: 0.65, ar: 0.563 }
// Bright, white-sky art is dimmed so it never glares.
const SPLIT: Look = { src: '/bg/split.webp', pos: '50% 30%', dim: 0.8, ar: 0.562, filter: 'brightness(0.6)' }
const GRIN: Look = { src: '/bg/grin.webp', pos: '50% 25%', dim: 0.8, ar: 0.562, filter: 'brightness(0.6)' }

const CARD: Look = { src: '/bg/card.webp', pos: '50% 25%', dim: 0.6, ar: 0.562 }
const LELOUCH_BLACK: Look = { src: '/bg/lelouch-black.webp', pos: '50% 60%', dim: 0.5, ar: 0.462 }

/** The pool every screen draws from at random. */
const ALL: Look[] = [AYANO_DARK, AYANO_RED, AIZEN, LELOUCH, TEA, AIZEN_CLOSE, PUPPET, SPLIT, GRIN, CARD, LELOUCH_BLACK]

// Shuffle bag: every image is shown once before any image repeats.
let bag: string[] = []

function pickRandom(not?: string): string {
  if (bag.length === 0) {
    bag = ALL.map((l) => l.src)
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[bag[i], bag[j]] = [bag[j], bag[i]]
    }
    // Don't start the new round with the image still on screen.
    if (bag[bag.length - 1] === not) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]]
  }
  return bag.pop() as string
}

/**
 * Each screen change picks a different piece of art at random. All art stays
 * mounted and loaded; changing screens only fades opacity between them, so nothing pops in late or re-renders mid-fade.
 */
export function Backdrop({ phase }: { phase: string }) {
  const [active, setActive] = useState(() => pickRandom())
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setActive((prev) => pickRandom(prev))
  }, [phase])

  // GSAP: the new art pops in with an overshoot, then idles with a slow float.
  const refs = useRef<Record<string, HTMLDivElement | null>>({})
  useLayoutEffect(() => {
    if (!motionOK()) return
    const el = refs.current[active]
    if (!el) return
    const wide = window.matchMedia('(min-width: 700px)').matches
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .fromTo(
          el,
          { scale: 1.14, y: 36, x: wide ? 40 : 0, rotation: wide ? 2 : 0, transformOrigin: '70% 100%' },
          { scale: 1, y: 0, x: 0, rotation: 0, duration: 1.1, ease: 'expo.out' },
        )
        .to(el, { scale: 1.035, y: -10, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    })
    return () => {
      // Leave it where it is while it fades out, then reset.
      ctx.kill()
      window.setTimeout(() => gsap.set(el, { clearProps: 'transform' }), 600)
    }
  }, [active])
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-ink" aria-hidden>
      {ALL.map((l) => (
        <div
          key={l.src}
          ref={(n) => { refs.current[l.src] = n }}
          className="bg-art"
          style={
            {
              backgroundImage: `url(${l.src})`,
              backgroundPosition: l.pos,
              filter: l.filter,
              opacity: l.src === active ? 1 : 0,
              '--ar': l.ar,
            } as CSSProperties
          }
        >
          <div
            className="bg-dim"
            style={{ background: `linear-gradient(to bottom, rgba(14,13,18,${l.dim * 0.55}) 0%, rgba(14,13,18,${l.dim}) 45%, rgba(14,13,18,0.94) 100%)` }}
          />
        </div>
      ))}
    </div>
  )
}
