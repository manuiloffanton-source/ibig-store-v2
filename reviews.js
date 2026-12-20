import { gsap } from 'gsap'

const rail = document.querySelector('.reviews')
const group = rail.querySelector('.quotes')
// Keep native horizontal scrolling for touch, keyboard and reduced motion.
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const copy = group.cloneNode(true)
  copy.setAttribute('aria-hidden', 'true')
  rail.append(copy)
  let touching = false
  let resumeAt = 0
  let width = group.getBoundingClientRect().width
  let inset = parseFloat(getComputedStyle(rail).paddingLeft)
  let x = rail.scrollLeft
  const tick = (_, elapsed) => {
    if (touching || performance.now() < resumeAt) {
      x = rail.scrollLeft
      return
    }
    x += Math.min(elapsed, 60) * .022
    if (x >= width + inset) x -= width
    rail.scrollLeft = x
  }
  const resize = new ResizeObserver(() => {
    width = group.getBoundingClientRect().width
    inset = parseFloat(getComputedStyle(rail).paddingLeft)
  })
  resize.observe(group)
  resize.observe(rail)
  const observer = new IntersectionObserver(([entry]) => {
    gsap.ticker.remove(tick)
    if (entry.isIntersecting) {
      x = rail.scrollLeft
      gsap.ticker.add(tick)
    }
  })
  observer.observe(rail)
  const events = new AbortController()
  const options = {signal: events.signal, passive: true}
  const manualScroll = () => { resumeAt = performance.now() + 1800 }
  rail.addEventListener('touchstart', () => { touching = true }, options)
  const release = () => { touching = false; manualScroll() }
  rail.addEventListener('touchend', release, options)
  rail.addEventListener('touchcancel', release, options)
  rail.addEventListener('keydown', manualScroll, options)
  rail.addEventListener('wheel', e => { if (e.deltaX) manualScroll() }, options)
  return () => {
    resize.disconnect()
    observer.disconnect()
    events.abort()
    gsap.ticker.remove(tick)
    copy.remove()
  }
})
