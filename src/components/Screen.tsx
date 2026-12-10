import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { gsap } from 'gsap'
import { COLORS, REVEAL_AT, introTargets, motionOK, riseIn } from '../lib/fx'

let wipeCount = 0

/** Each screen gets the next transition in the rotation so they don't all feel the same. */
function playWipe(variant?: number) {
  const kind = variant ?? wipeCount++ % 4
  const layer = document.createElement('div')
  Object.assign(layer.style, { position: 'fixed', inset: '0', zIndex: '50', pointerEvents: 'none', overflow: 'hidden' })
  const strip = (css: Partial<CSSStyleDeclaration>, edge?: string) => {
    const d = document.createElement('div')
    Object.assign(d.style, { position: 'absolute', background: COLORS.ink, willChange: 'transform', ...css })
    if (edge) d.style.setProperty(edge, `4px solid ${COLORS.accent}`)
    layer.appendChild(d)
    return d
  }
  document.body.appendChild(layer)
  const tl = gsap.timeline({ onComplete: () => layer.remove() })
  const ease = 'power3.inOut'
  if (kind === 0) {
    // doors: left / right
    const l = strip({ left: '0', top: '0', bottom: '0', width: '50%' }, 'border-right')
    const r = strip({ right: '0', top: '0', bottom: '0', width: '50%' }, 'border-left')
    tl.to(l, { xPercent: -101, duration: 0.5, ease }, 0.04).to(r, { xPercent: 101, duration: 0.5, ease }, 0.04)
  } else if (kind === 1) {
    // shutters: top / bottom
    const t = strip({ left: '0', right: '0', top: '0', height: '50%' }, 'border-bottom')
    const b = strip({ left: '0', right: '0', bottom: '0', height: '50%' }, 'border-top')
    tl.to(t, { yPercent: -101, duration: 0.5, ease }, 0.04).to(b, { yPercent: 101, duration: 0.5, ease }, 0.04)
  } else if (kind === 2) {
    // blinds: four columns lift away in sequence
    const cols = [0, 1, 2, 3].map((i) => strip({ left: `${i * 25}%`, top: '0', bottom: '0', width: '25.5%' }, 'border-right'))
    tl.to(cols, { yPercent: -101, duration: 0.45, ease: 'power3.in', stagger: 0.06 }, 0.02)
  } else if (kind === 4) {
    // curtain: accent sheet trails the ink sheet as both lift away (home only)
    const a = strip({ inset: '0' })
    a.style.background = COLORS.accent
    const d = strip({ inset: '0' })
    tl.to(d, { yPercent: -101, duration: 0.7, ease: 'power4.inOut' }, 0.05).to(a, { yPercent: -101, duration: 0.7, ease: 'power4.inOut' }, 0.14)
  } else {
    // iris: circle closes in on the centre
    const d = strip({ inset: '0' })
    d.style.clipPath = 'circle(150% at 50% 50%)'
    tl.to(d, { clipPath: 'circle(0% at 50% 50%)', duration: 0.55, ease: 'power2.inOut' }, 0.04)
  }
  return { kill: () => { tl.kill(); layer.remove() } }
}

type Props = {
  children: ReactNode
  footer?: ReactNode
  /** Pin a specific transition instead of the rotation. */
  wipe?: number
}

/**
 * Every screen enters with a split-panel reveal, then its content rises in.
 * Elements tagged `data-fx` are skipped here because their screen animates them itself.
 */
export function Screen({ children, footer, wipe: wipeKind }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !motionOK()) return
    let observer: MutationObserver | undefined

    const wipe = playWipe(wipeKind)
    const ctx = gsap.context(() => {
      const items = introTargets(root).slice(0, 16)
      const footerEl = root.querySelector('[data-screen-footer]')
      const tl = gsap.timeline({
        onComplete: () => {
                    // From now on, anything added to a .stagger list animates in too.
          observer = new MutationObserver((muts) => {
            const fresh: Element[] = []
            for (const m of muts) {
              m.addedNodes.forEach((n) => {
                if (!(n instanceof HTMLElement) || n.hasAttribute('data-fx')) return
                if (n.matches('.stagger')) {
                  fresh.push(...Array.from(n.children).filter((c) => !c.hasAttribute('data-fx')))
                } else if (n.parentElement?.matches('.stagger')) {
                  fresh.push(n)
                }
              })
            }
            riseIn(fresh)
          })
          observer.observe(root, { childList: true, subtree: true })
        },
      })

      if (items.length) {
        tl.from(
          items,
          {
            y: 28,
            opacity: 0,
            duration: 0.5,
            ease: 'power3.out',
            stagger: { each: Math.min(0.05, 0.4 / items.length) },
            clearProps: 'transform,opacity',
          },
          REVEAL_AT,
        )
      }
      if (footerEl) {
        tl.from(footerEl, { y: 40, opacity: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' }, REVEAL_AT)
      }
    }, root)

    return () => {
      wipe?.kill()
      observer?.disconnect()
      ctx.revert()
    }
  }, [])

  return (
    <div ref={rootRef} className="relative z-10 h-dvh flex flex-col pt-safe pl-safe pr-safe">
      <div className="flex-1 flex flex-col px-4 pb-4 overflow-hidden w-full max-w-md mx-auto">
        {children}
      </div>
      {footer && (
        <div data-screen-footer className="w-full max-w-md mx-auto px-4 pt-2 pb-safe">
          {footer}
        </div>
      )}

    </div>
  )
}
