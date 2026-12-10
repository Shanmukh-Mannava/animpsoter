type Direction = 'forward' | 'back'

/**
 * Applies a state change and tells the incoming Screen which way we're going
 * (`html[data-nav]`), so its GSAP slash wipe can sweep left-to-right for
 * forward and right-to-left for back. The animation itself lives in
 * components/Screen.tsx.
 */
export function withTransition(direction: Direction, mutate: () => void) {
  const root = document.documentElement
  root.dataset.nav = direction
  mutate()
  window.setTimeout(() => {
    if (root.dataset.nav === direction) delete root.dataset.nav
  }, 800)
}
