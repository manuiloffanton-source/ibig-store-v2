import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const story = document.querySelector('.story')
const stage = story.querySelector('main')
const backdrop = document.querySelector('.backdrop')
const hits = story.querySelector('.hits')
const trade = story.querySelector('.trade')
const brand = stage.querySelector('.brand')
const menu = stage.querySelector('nav button')
const cart = stage.querySelector('nav a')
const intro = stage.querySelector('.actions')
const products = [...hits.querySelectorAll('.product')]
const words = hits.querySelectorAll('h2 span')
const media = gsap.matchMedia()

media.add({
  animate: '(prefers-reduced-motion: no-preference)',
  landscape: '(orientation: landscape)',
  small: '(max-height: 539px)',
  light: '(pointer: coarse), (max-width: 800px)',
}, ({ conditions: { animate, landscape, small, light } }) => {
  if (!animate || (small && !landscape) || innerHeight < 320) return
  // Keep the backdrop anchored to the sticky stage.
  stage.prepend(backdrop)
  stage.append(hits, trade)
  story.classList.add('scrolling')
  trade.inert = hits.inert = true
  let syncTide
  const scene = gsap.timeline({
    scrollTrigger: {
      id: 'store-story',
      trigger: story,
      start: 'top top',
      end: 'bottom bottom',
      scrub: light ? .19 : .36,
      invalidateOnRefresh: true,
      onRefresh: () => syncTide?.(),
    },
    onUpdate() {
      const time = scene.time()
      const hideHits = time < .54 || time > 1.28
      if (intro.inert !== (time > .12)) intro.inert = time > .12
      if (hits.inert !== hideHits) hits.inert = hideHits
      if (trade.inert !== (time < 1.72)) trade.inert = time < 1.72
    },
  })
  // Leave the menu anchored and move the cart clear of the incoming logo.
  scene.to(cart, {
    x: () => menu.offsetLeft - cart.offsetLeft - cart.offsetWidth - 6,
    duration: .22, ease: 'sine.inOut',
  }, .115)
    .fromTo(brand, { autoAlpha: 0, scale: .88 }, {
      autoAlpha: 1, scale: 1, transformOrigin: 'left center', duration: .125, ease: 'power2.out',
    }, .225)
  // Slide a fixed mask over the stationary glass instead of repainting two gradients.
  const art = stage.querySelector('.art')
  const wipe = document.createElement('div')
  if (light && !landscape) {
    wipe.className = 'glass-wipe'
    wipe.append(...art.children)
    art.append(wipe)
    scene.fromTo(wipe, {xPercent: -36}, {xPercent: 36, duration: .25, ease: 'none'}, 0)
      .fromTo(wipe.firstElementChild, {xPercent: 144}, {xPercent: -144, duration: .25, ease: 'none'}, 0)
  } else {
    scene.fromTo(art, { '--sweep': '-12%' }, {
      '--sweep': '110%', duration: .25, ease: 'none',
    }, 0)
  }
  scene.to(intro, { autoAlpha: 0, y: 18, duration: .15 }, 0)
    .set('.art', { autoAlpha: 0 }, .25)
    .to('h1 span', {
      xPercent: i => i ? 14 : -14, y: -18,
      autoAlpha: 0, duration: .17, stagger: .035, ease: 'sine.inOut',
    }, 0)
    .from(hits, { autoAlpha: 0, duration: .15, ease: 'sine.inOut' }, .17)
    .fromTo('.silk', { autoAlpha: 0 }, { autoAlpha: 1, duration: .22 }, 0)
    .to('.silk', { autoAlpha: 0, duration: .39, ease: 'sine.inOut' }, .31)
    .fromTo('.silk > div', {
      yPercent: i => i ? 42 : -42, rotation: i => i ? 24 : -32,
    }, {
      yPercent: i => i ? -52 : 52, rotation: i => i ? -26 : 20,
      duration: .7, ease: 'sine.inOut',
    }, 0)
    .from(words, {
      xPercent: i => (i - 1) * 28,
      yPercent: i => i === 1 ? 75 : -45,
      opacity: 0, duration: .21, stagger: { each: .035, from: 'center' },
      ease: 'power2.out',
    }, .15)
    .fromTo('#hits-title', { y: () => innerHeight * .33 },
      { y: 0, duration: .31, ease: 'power2.inOut' }, .345)
  products.forEach((product, i) => {
    const side = landscape ? [-1, 1, 1, -1, -1, 1][i] : i % 2 ? 1 : -1
    const row = landscape ? [0, 1, 0, 1, 2, 1][i] : Math.floor(i / 2)
    const start = .39 + row * .09
    scene.from(product, {
      x: () => side * innerWidth * (landscape ? .72 : .55),
      y: () => innerHeight * .055,
      rotation: side * 6, opacity: 0,
      duration: .36, ease: 'power1.inOut',
    }, start)
    .from(product.lastElementChild, { opacity: 0, y: 8, duration: .15 }, start + .21)
  })
  // One moving Bézier contour drives both the reveal and its refracted highlights.
  const tide = { progress: 0 }
  const shore = stage.querySelector('#shore')
  const bands = [...stage.querySelectorAll('.tide > path')]
  // A fixed curve can travel as a composited layer on phones. Its content
  // counter-translates so the photograph stays in the same viewport position.
  const curtain = document.createElement('div')
  const glow = document.createElement('canvas')
  const ctx = light && glow.getContext('2d')
  const layers = ctx ? [curtain, glow] : [trade, '.tide']
  if (ctx) {
    curtain.className = 'curtain'
    glow.className = 'tide-light'
    glow.setAttribute('aria-hidden', 'true')
    stage.append(curtain, glow)
    curtain.append(trade)
    glow.width = landscape ? 720 : 360
    glow.height = landscape ? 360 : 720
    ctx.scale(glow.width, glow.height)
    const gradient = ctx.createLinearGradient(0, 0, 1, 0)
    stage.querySelectorAll('#prism stop').forEach(stop =>
      gradient.addColorStop(stop.offset.baseVal, stop.getAttribute('stop-color')))
    ctx.fillStyle = gradient
    // Same contour as the mobile mask, at 2.2 times its normalized height.
    const front = 'M-.2 .86 C.76 .75 .24 .25 1.2 .14'
    for (let i = 1; i <= 40; i++) {
      const spread = (i / 40) ** 2
      ctx.globalAlpha = .048
      ctx.fill(new Path2D(front + ` L1.2 .14 C.24 ${.25 + .22 * spread} .76 ${.75 + .22 * spread} -.2 .86Z`))
      ctx.globalAlpha = .014
      ctx.fill(new Path2D(front + ` L1.2 .14 C.24 ${.25 - .09 * spread} .76 ${.75 - .09 * spread} -.2 .86Z`))
    }
    ctx.globalAlpha = .85
    ctx.lineWidth = .006
    ctx.strokeStyle = gradient
    ctx.stroke(new Path2D(front))
  }
  const widths = [.17, .068, .009]
  const headerItems = [menu, cart, brand]
  const tint = headerItems.map(el => gsap.quickSetter(el, 'filter'))
  const cubic = (u, p, q, r, s) => {
    const v = 1 - u
    return v ** 3 * p + 3 * v * u * (v * q + u * r) + u ** 3 * s
  }
  // Invert the horizontal coordinate of the same curve used by the SVG.
  function curvePosition(x) {
    let lo = 0, hi = 1
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2
      if (cubic(mid, -.2, .76, .24, 1.2) < x) lo = mid
      else hi = mid
    }
    return (lo + hi) / 2
  }
  let metrics
  const clearMetrics = () => { metrics = null }
  const resize = new ResizeObserver(clearMetrics)
  resize.observe(stage)
  function measureHeader() {
    const frame = stage.getBoundingClientRect()
    const menuBox = menu.getBoundingClientRect()
    return headerItems.map(el => {
      // Refresh can seek the timeline before the cart has reached its final position.
      const box = el === cart
        ? {left: menuBox.left - cart.offsetWidth - 6, right: menuBox.left - 6,
           top: menuBox.top, bottom: menuBox.bottom}
        : el.getBoundingClientRect()
      return {
        left: curvePosition((box.left - frame.left) / frame.width),
        right: curvePosition((box.right - frame.left) / frame.width),
        top: box.top - frame.top, bottom: box.bottom - frame.top, height: frame.height,
      }
    })
  }
  const previous = []
  function drawTide() {
    const t = tide.progress
    const y = 1.6 - 2.2 * t
    const bend = ctx ? 1 : Math.sin(t * Math.PI)
    const left = y + .36 * bend
    const right = y - .36 * bend
    const a = y + (ctx ? .25 : bend * (.75 - t))
    const b = y + (ctx ? -.25 : bend * (.25 - t))
    if (!metrics && t > 0) metrics = measureHeader()
    metrics?.forEach((box, i) => {
      const edge = u => cubic(u, left, a, b, right) * box.height
      const start = edge(box.right) - box.bottom
      const end = edge(box.left) - box.top
      const amount = gsap.utils.clamp(0, 1, (12 - start) / (end - start + 24))
      if (previous[i] === amount) return
      previous[i] = amount
      tint[i](amount ? `invert(${amount * amount * (3 - 2 * amount)})` : 'none')
    })
    if (ctx) return
    const front = `M-.2 ${left} C.76 ${a} .24 ${b} 1.2 ${right}`
    shore.setAttribute('d', front + ' V2 H-.2 Z')
    widths.forEach((width, i) => {
      const w = width * bend
      const shift = (t - .5) * w * 5
      bands[i].setAttribute('d', front +
        ` L1.2 ${right+w*.35} C.24 ${b+w+shift} .76 ${a+w-shift} -.2 ${left+w*.3} Z`)
    })
  }
  // Refreshes can seek the GSAP timeline with tween callbacks suppressed.
  syncTide = () => {
    clearMetrics()
    previous.length = 0
    if (tide.progress > 0) drawTide()
    else tint.forEach(set => set('none'))
  }
  if (ctx) {
    const travel = { duration: .61, ease: 'none', force3D: true }
    scene.fromTo(curtain, {yPercent: 50}, {...travel, yPercent: -50}, 1.16)
      .fromTo(glow, {yPercent: 110}, {...travel, yPercent: -110}, 1.16)
      .fromTo(trade, {yPercent: -110}, {...travel, yPercent: 110}, 1.16)
  }
  scene.to('.product', { yPercent: -12, stagger: .025, duration: .32, ease: 'sine.inOut' }, 1.16)
    .to('#hits-title', { yPercent: -45, opacity: 0, duration: .24 }, 1.24)
    .set(layers, {autoAlpha: 1}, 1.16)
    .to(tide, {progress: 1, duration: .61, ease: 'none', onUpdate: drawTide}, 1.16)
    .set(hits, {autoAlpha: 0}, 1.76)
    .set(ctx ? curtain : trade, {clipPath: 'none'}, 1.77)
    .set(layers.slice(1), {autoAlpha: 0}, 1.77)
    .from('.trade-photo', { scale: 1.18, yPercent: 6, opacity: .15, duration: .55, ease: 'sine.inOut' }, 1.35)
    .from('#trade-title', { yPercent: 35, opacity: 0, duration: .29, ease: 'power2.out' }, 1.57)
    .fromTo('.trade-copy', {y: 22, autoAlpha: 0}, {y: 0, autoAlpha: 1, duration: .31}, 1.61)
  return () => {
    if (wipe.isConnected) wipe.replaceWith(...wipe.children)
    resize.disconnect()
    glow.remove()
    curtain.remove()
    headerItems.forEach(el => el.style.removeProperty('filter'))
    trade.inert = hits.inert = intro.inert = false
    story.classList.remove('scrolling')
    story.before(backdrop)
    story.append(hits, trade)
  }
})

media.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
  const cleanups = products.map(product => {
    const zoom = gsap.quickTo(product.querySelector('.visual'), 'scale', {
      duration: .35, ease: 'power2.out',
    })
    const enter = () => zoom(1.07)
    const leave = () => zoom(1)
    product.addEventListener('mouseenter', enter)
    product.addEventListener('mouseleave', leave)
    return () => {
      product.removeEventListener('mouseenter', enter)
      product.removeEventListener('mouseleave', leave)
    }
  })
  return () => cleanups.forEach(cleanup => cleanup())
})
