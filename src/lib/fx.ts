import { gsap } from 'gsap'

/**
 * Central GSAP toolkit. GSAP is installed locally (node_modules/gsap), so the
 * game stays fully offline. Everything here is a no-op when the OS asks for
 * reduced motion.
 */

export const COLORS = {
  accent: '#ff5577',
  paper: '#f2ede3',
  good: '#5fd68a',
  bad: '#ff6161',
  ink: '#0e0d12',
}

/** Seconds into a screen's intro at which its content starts appearing (the slash is mid-sweep). */
export const REVEAL_AT = 0.2

export const STAR = 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)'
const rand = (min: number, max: number) => gsap.utils.random(min, max) as number

export function motionOK(): boolean {
  try {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return true
  }
}

/**
 * Safety net for one-shot overlays: if a screen change kills their tween, they
 * would otherwise stay on top of the app forever.
 */
function removeLater(el: Element, seconds: number) {
  window.setTimeout(() => el.remove(), (seconds + 0.3) * 1000)
}

/** Everything a screen animates on entry: list children, headers and anything tagged data-intro. */
export function introTargets(root: Element): HTMLElement[] {
  const found = root.querySelectorAll<HTMLElement>('.stagger > *:not([data-fx]), header, [data-intro]')
  return Array.from(new Set(found))
}

/** Items rise up with a little skew, one after another. */
export function riseIn(items: Element[], delay = 0) {
  if (!motionOK() || items.length === 0) return null
  const list = items.slice(0, 16)
  return gsap.from(list, {
    y: 24,
    opacity: 0,
    duration: 0.5,
    ease: 'power3.out',
    delay,
    stagger: { each: Math.min(0.05, 0.4 / list.length) },
    clearProps: 'transform,opacity',
  })
}

/** Violent camera shake. Defaults to the whole app. */
export function shake(selectorOrEl: string | Element = '#root', power = 10, duration = 0.5) {
  if (!motionOK()) return null
  // Resolve here: a string selector inside gsap.context() would be scoped to that context's root.
  const target = typeof selectorOrEl === 'string' ? document.querySelector(selectorOrEl) : selectorOrEl
  if (!target) return null
  const steps = Math.max(3, Math.round(duration / 0.04))
  const tl = gsap.timeline({ onComplete: () => void gsap.set(target, { clearProps: 'x,y,rotation' }) })
  for (let i = 0; i < steps; i++) {
    const falloff = 1 - i / steps
    tl.to(target, {
      x: rand(-power, power) * falloff,
      y: rand(-power, power) * falloff,
      rotation: rand(-0.6, 0.6) * falloff * (power / 10),
      duration: 0.04,
      ease: 'none',
    })
  }
  tl.to(target, { x: 0, y: 0, rotation: 0, duration: 0.05 })
  return tl
}

/** Full-screen colour flash that decays. */
export function flash(color: string = COLORS.paper, peak = 0.6, duration = 0.5) {
  if (!motionOK()) return
  const d = document.createElement('div')
  Object.assign(d.style, {
    position: 'fixed',
    inset: '0',
    background: color,
    pointerEvents: 'none',
    zIndex: '70',
    opacity: '0',
  })
  document.body.appendChild(d)
  removeLater(d, duration)
  gsap.fromTo(d, { opacity: peak }, { opacity: 0, duration, ease: 'power2.out', onComplete: () => d.remove() })
}

/** Manga-style radial focus lines that punch in and fade. */
export function focusLines(color: string = COLORS.paper, peak = 0.35) {
  if (!motionOK()) return
  const d = document.createElement('div')
  const mask = 'radial-gradient(circle at 50% 50%, transparent 16%, #000 60%)'
  Object.assign(d.style, {
    position: 'fixed',
    inset: '-50%',
    pointerEvents: 'none',
    zIndex: '60',
    background: `repeating-conic-gradient(from 0deg at 50% 50%, ${color} 0deg 1.2deg, transparent 1.2deg 4.6deg)`,
    maskImage: mask,
    opacity: '0',
  })
  d.style.setProperty('-webkit-mask-image', mask)
  document.body.appendChild(d)
  removeLater(d, 1)
  gsap
    .timeline({ onComplete: () => d.remove() })
    .fromTo(d, { opacity: 0, scale: 1.6, rotation: 0 }, { opacity: peak, scale: 1, duration: 0.12, ease: 'power4.out' })
    .to(d, { opacity: 0, rotation: rand(-10, 10), duration: 0.7, ease: 'power2.in' })
}

type BurstOptions = {
  colors?: string[]
  count?: number
  /** 1 = default reach. */
  power?: number
  size?: number
  gravity?: number
  direction?: 'all' | 'up'
}

/** Confetti / sparkle explosion from an element's centre or a screen point. */
export function burst(origin: Element | { x: number; y: number }, o: BurstOptions = {}) {
  if (!motionOK()) return
  const { colors = [COLORS.accent, COLORS.paper], count = 28, power = 1, size = 9, gravity = 160, direction = 'all' } = o
  let cx: number
  let cy: number
  if (origin instanceof Element) {
    const r = origin.getBoundingClientRect()
    cx = r.left + r.width / 2
    cy = r.top + r.height / 2
  } else {
    cx = origin.x
    cy = origin.y
  }

  const layer = document.createElement('div')
  Object.assign(layer.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '80', overflow: 'hidden' })
  document.body.appendChild(layer)
  removeLater(layer, 2.5)

  const tl = gsap.timeline({ onComplete: () => layer.remove() })
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div')
    const kind = Math.random()
    const s = size * rand(0.6, 1.4)
    Object.assign(p.style, {
      position: 'absolute',
      left: `${cx}px`,
      top: `${cy}px`,
      width: `${kind < 0.4 ? s * 1.6 : s}px`,
      height: `${kind < 0.4 ? s * 0.6 : s}px`,
      background: colors[i % colors.length],
      marginLeft: `${-s / 2}px`,
      marginTop: `${-s / 2}px`,
    })
    if (kind >= 0.4 && kind < 0.75) p.style.clipPath = STAR
    else if (kind >= 0.75) p.style.borderRadius = '50%'
    layer.appendChild(p)

    const angle = direction === 'up' ? rand(-Math.PI * 0.95, -Math.PI * 0.05) : rand(0, Math.PI * 2)
    const dist = rand(0.35, 1) * 260 * power
    const t0 = rand(0, 0.05)
    tl.to(
      p,
      {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        rotation: rand(-540, 540),
        duration: rand(0.5, 0.9),
        ease: 'power3.out',
      },
      t0,
    )
    tl.to(p, { y: `+=${gravity * rand(0.6, 1.2)}`, opacity: 0, scale: 0.4, duration: rand(0.5, 0.8), ease: 'power1.in' }, t0 + 0.55)
  }
}

type SlamOptions = { delay?: number; onImpact?: () => void; from?: number }

/** Drop a big element in from "camera" scale and land it with an impact. */
export function slam(target: gsap.TweenTarget, { delay = 0, onImpact, from = 3.2 }: SlamOptions = {}) {
  if (!motionOK()) {
    onImpact?.()
    return null
  }
  return gsap
    .timeline({ delay })
    .fromTo(
      target,
      { scale: from, opacity: 0, rotation: rand(-8, 8), y: -30 },
      { scale: 1, opacity: 1, rotation: 0, y: 0, duration: 0.26, ease: 'power4.in' },
    )
    .call(() => onImpact?.())
    .to(target, { scale: 1.07, duration: 0.07, ease: 'power2.out' })
    .to(target, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' })
}

/** Quick elastic squash used for taps on selectable tiles. */
export function pulse(el: Element) {
  if (!motionOK()) return
  gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' })
}

/**
 * App-wide extras: drifting screentone, floating sparkles, tap feedback.
 * Returns a cleanup function.
 */
export function installGlobalFx(): () => void {
  if (!motionOK()) return () => {}

  // Screentone stays static: animating its background-position repaints the whole screen every frame.

  const layer = document.createElement('div')
  Object.assign(layer.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '0', overflow: 'hidden' })
  document.body.appendChild(layer)
  const ctx = gsap.context(() => {
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('div')
      const size = rand(4, 11)
      Object.assign(s.style, {
        position: 'absolute',
        left: `${rand(0, 100)}%`,
        top: '0',
        width: `${size}px`,
        height: `${size}px`,
        background: i % 3 === 0 ? COLORS.paper : COLORS.accent,
        clipPath: STAR,
        opacity: '0',
        willChange: 'transform, opacity',
      })
      layer.appendChild(s)
      gsap
        .timeline({ repeat: -1, delay: rand(0, 8) })
        .fromTo(
          s,
          { y: window.innerHeight + 30, x: 0, rotation: 0, opacity: 0 },
          { y: -40, x: rand(-60, 60), rotation: rand(-360, 360), duration: rand(9, 17), ease: 'none' },
        )
        .to(s, { opacity: rand(0.15, 0.45), duration: 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
    }
  }, layer)

  const onClick = (e: MouseEvent) => {
    const target = e.target as Element | null
    if (!target) return
    const tile = target.closest<HTMLElement>('button.panel')
    if (tile) pulse(tile)
    if ((tile || target.closest('.btn')) && 'vibrate' in navigator) navigator.vibrate(8)
    const btn = target.closest<HTMLButtonElement>('.btn:not(:disabled)')
    if (btn) {
      const r = btn.getBoundingClientRect()
      const at = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      burst(at, { count: 10, power: 0.45, size: 6, gravity: 40, colors: [COLORS.accent, COLORS.paper] })
    }
  }
  document.addEventListener('click', onClick)

  return () => {
    document.removeEventListener('click', onClick)
    ctx.revert()
    layer.remove()
  }
}
