import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}
const width = () => window.innerWidth
export const usePageWidth = () => useSyncExternalStore(subscribe, width)

type Place = 'top' | 'slot' | 'open' | 'hint' | 'answer' | number

// The ungraded replot keeps the app navigation under the paper.
function paperBottom(host: HTMLElement) {
  if (host.classList.contains('da-replot')) {
    const bar = host.ownerDocument.querySelector('.bottom-navigation')?.getBoundingClientRect()
    if (bar && bar.height > 0 && bar.top > 0) return Math.min(window.innerHeight, bar.top)
  }
  return window.innerHeight
}

// Measure the real slot and destination, including the pinned table heading.
// On a short screen offer a direct route back instead of shrinking the table.
function fitChoice(host: HTMLElement, slot: HTMLElement, target: HTMLElement, preferred: number) {
  const rail = host.querySelector('.rail')?.getBoundingClientRect().height ?? 60
  const heading = slot.closest('table')?.querySelector('th')
  const headingStyle = heading && getComputedStyle(heading)
  const pinned = heading && headingStyle?.position === 'sticky'
    ? (parseFloat(headingStyle.top) || rail) + heading.getBoundingClientRect().height : 0
  const start = Math.max(rail, pinned) + 6
  const end = paperBottom(host) - 6
  const jump = host.querySelector<HTMLButtonElement>('[data-return-slot]')
  if (jump) jump.hidden = true
  const slotTop = slot.getBoundingClientRect().top
  const bottom = target.getBoundingClientRect().bottom
  if (bottom - slotTop <= end - start) {
    // Clamp the original scroll request so that both ends remain visible.
    return Math.max(bottom - end, Math.min(preferred, slotTop - start))
  }
  if (jump) jump.hidden = false
  const rect = target.getBoundingClientRect()
  const prior = jump?.getBoundingClientRect().top ?? rect.top
  const available = end - rail - 6
  const first = rect.bottom - prior <= available ? prior : rect.top
  return first - rail - Math.max(6, (available - (rect.bottom - first)) * .25)
}

function focusItem(el: HTMLElement) {
  if (el.matches('.retry')) el.tabIndex = -1
  el.focus({ preventScroll: true })
}

// The shell resets the page scroll on navigation. Restore the actual pending
// task after that reset, leaving a fresh question at its statement.
export function resumePaper(host: HTMLElement) {
  const slot = host.querySelector<HTMLElement>('.da-work [data-slot]')
  if (!slot) return
  const target = host.querySelector<HTMLElement>('.retry')
    ?? host.querySelector<HTMLElement>('[data-choice][aria-pressed="true"]')
    ?? host.querySelector<HTMLElement>('[data-choice]')
  if (!target && host.dataset.step === '0') return
  focusItem(target ?? slot)
  const delta = slot.getBoundingClientRect().top - paperBottom(host) * .4
  window.scrollBy(0, target ? fitChoice(host, slot, target, delta) : delta)
}

// Capture before useSyncExternalStore re-renders a responsive table. A resize
// may also change only the available height, leaving the markup untouched.
function followResize(host: HTMLElement) {
  let timer: number | undefined
  const cancel = () => window.clearTimeout(timer)
  // Reading elsewhere by scrolling leaves keyboard focus on an old answer.
  // Do not pull the reader back until the next deliberate action in the work.
  let reading = false
  const browse = () => { reading = true; cancel() }
  const readingKey = (event: KeyboardEvent) => {
    if (['PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(event.key)) browse()
  }
  const engage = (event: Event) => {
    if (event.target instanceof Element && event.target.closest('.da-work')) reading = false
  }
  const resize = () => {
    if (reading) return
    const active = document.activeElement
    if (!(active instanceof HTMLElement) || !host.contains(active) || host.querySelector('dialog[open]')) return
    const work = active.closest<HTMLElement>('.da-work[data-node]')
    if (!work) return
    const selector = active.hasAttribute('data-choice')
      ? '[data-choice="' + active.dataset.choice + '"]'
      : ['.retry', '[data-slot]', '[data-judge]', '[data-return-slot]'].find(key => active.matches(key))
    if (!selector) return
    const node = work.dataset.node
    cancel()
    timer = window.setTimeout(() => {
      if (!host.contains(work) || node !== work.dataset.node || host.querySelector('dialog[open]')) return
      const target = work.querySelector<HTMLElement>(selector)
      const slot = work.querySelector<HTMLElement>('[data-slot]')
      if (!slot || !target || target.hidden) return
      // A removed focus node normally leaves focus on the body. Any other
      // change of focus belongs to the user and must not be overridden.
      if (document.activeElement !== active && (active.isConnected || document.activeElement !== document.body)) return
      if (target !== active) focusItem(target)
      const delta = target === slot || target.hasAttribute('data-return-slot')
        ? target.getBoundingClientRect().top - paperBottom(host) * .4
        : fitChoice(host, slot, target, 0)
      if (delta) window.scrollBy(0, delta)
    }, 0)
  }
  const inputs = ['pointerdown','keydown','touchstart'] as const
  host.addEventListener('focusin', engage)
  host.addEventListener('click', engage)
  window.addEventListener('wheel', browse, { passive: true })
  window.addEventListener('touchmove', browse, { passive: true })
  window.addEventListener('keydown', readingKey)
  window.addEventListener('resize', resize, true)
  for (const name of inputs) window.addEventListener(name, cancel, { passive: true })
  return () => {
    cancel()
    host.removeEventListener('focusin', engage)
    host.removeEventListener('click', engage)
    window.removeEventListener('wheel', browse)
    window.removeEventListener('touchmove', browse)
    window.removeEventListener('keydown', readingKey)
    window.removeEventListener('resize', resize, true)
    for (const name of inputs) window.removeEventListener(name, cancel)
  }
}

// Read actual positions after React has replaced the current step. A tall table
// should show the active row together with its heading, not just the footer.
export function usePaperFocus() {
  const page = useRef<HTMLDivElement>(null)
  const next = useRef<Place | null>(null)
  useLayoutEffect(() => {
    if (page.current) return followResize(page.current)
  }, [])
  useLayoutEffect(() => {
    const place = next.current
    next.current = null
    const host = page.current
    if (place == null || !host) return
    const get = (selector: string) => host.querySelector<HTMLElement>(selector)
    if (place === 'top') {
      window.scrollTo(0,0)
      get('.da-source')?.scrollTo?.(0, 0)
      get('h1')?.focus({ preventScroll: true })
      return
    }
    if (typeof place === 'number') {
      get('[data-choice="' + place + '"]')?.focus({ preventScroll: true })
      return
    }
    const el = place === 'answer' ? get('.da-work h2') : get('[data-slot]') ?? get('[data-end]')
    if (!el) return
    const drawer = get('#da-options')
    const target = get('.retry') ?? get('[data-choice]')
    const focus = (place === 'hint' || place === 'open') && target ? target : el
    focusItem(focus)
    const margin = (get('.rail')?.getBoundingClientRect().height ?? 60) + 13
    const rect = el.getBoundingClientRect()
    const bottom = (drawer ?? el).getBoundingClientRect().bottom
    if (place === 'slot' && !drawer && rect.top >= margin + 58 && rect.bottom < paperBottom(host) - 82) return
    let top = rect.top
    const active = get('.current') ?? el.closest('table')
    const plot = get('.current .scatter, .current .box') ?? el.closest('.da-draw')?.previousElementSibling
    // The frequency table uses a thead. The deviation and product tables use a sticky first row.
    const row = el.closest('tr') ?? get('.da-work .workTable .ht, .da-work .workTable .in')
    const available = paperBottom(host) - margin - 15
    if (row) top = Math.min(top, row.getBoundingClientRect().top - (row.closest('table')?.querySelector('th')?.getBoundingClientRect().height ?? 0) - 8)
    if (plot && bottom - plot.getBoundingClientRect().top < available) top = Math.min(top, plot.getBoundingClientRect().top)
    // Keep a short question in view even when a long list of choices needs scrolling.
    if (active) {
      const area = active.getBoundingClientRect()
      if (bottom - area.top < available || (!row && area.height < available * .45)) top = Math.min(top, area.top)
    }
    if (place === 'hint' && focus && focus.getBoundingClientRect().bottom - top >= available) top = focus.getBoundingClientRect().top
    const pad = place === 'answer' ? margin : Math.max(margin, Math.min(212, (paperBottom(host) - (bottom - top)) * .48))
    const delta = top - pad
    window.scrollBy(0, drawer && target ? fitChoice(host, el, target, delta) : delta)
  })
  return { page, next }
}
