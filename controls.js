import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
const categories = {
  iPhone: 'iphone-1', MacBook: 'macbook', iPad: 'ipad-1', AirPods: 'airpods',
  'Apple Watch': 'watch', 'Аксессуары': 'accessories',
  'Красота и здоровье': 'beauty-health', 'ТВ, консоли и аудио': 'tv-audio',
}
const menu = {
  'Trade-in': 'collection/trade-in', 'Сервис': 'page/service_price-2',
  'Магазины': 'page/kontakty-1', 'Оплата': 'page/oplata',
}
const dialog = document.querySelector('dialog')
const form = dialog.querySelector('form')
const items = document.querySelector('#items')
const drawer = dialog.querySelector('.drawer')
const cart = dialog.querySelector('.cart-view')
const content = cart.querySelector('.cart-content')
const status = content.querySelector('p')
let loadTimeout
const close = document.querySelector('#close')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const cartButton = document.querySelector('[data-panel="cart"]')
const cartUrl = cartButton.href
cart.querySelector('a').href = cartUrl
let direction = 1
let entrance
let closing = false

function openPanel(panel) {
  if (closing) return
  const opening = !dialog.open
  const side = panel !== 'catalog' || !opening
  if (opening) {
    // Measure the animated icon before locking scroll. Keep this edge until close.
    const box = cartButton.getBoundingClientRect()
    direction = panel === 'cart' && box.left + box.width / 2 < innerWidth / 2 ? -1 : 1
    dialog.classList.toggle('from-left', direction < 0)
  }
  dialog.classList.toggle('side', side)
  dialog.classList.toggle('cart-drawer', panel === 'cart')
  document.querySelector('#heading').textContent = { menu: 'Меню', catalog: 'Каталог', cart: 'Корзина' }[panel]
  form.hidden = panel !== 'menu'
  cart.hidden = panel !== 'cart'
  items.replaceChildren()
  if (panel === 'menu') {
    const button = document.createElement('button')
    button.textContent = 'Каталог'
    button.onclick = () => openPanel('catalog')
    items.append(button)
  }
  if (panel === 'cart') {
    const frame = document.createElement('iframe')
    frame.title = 'Корзина iBig Store'
    frame.referrerPolicy = 'no-referrer'
    status.hidden = false
    status.textContent = 'Загружаем корзину…'
    frame.onload = () => {
      if (!frame.isConnected) return
      clearTimeout(loadTimeout)
      status.hidden = true
      frame.style.opacity = '1'
    }
    loadTimeout = setTimeout(() => {
      status.textContent = 'Загрузка занимает больше времени. Можно открыть корзину на сайте iBig.'
    }, 8000)
    frame.src = cartUrl
    content.append(frame)
  } else {
    for (const [label, path] of Object.entries(panel === 'menu' ? menu : categories)) {
      const link = document.createElement('a')
      link.href = 'https://ibig-store.ru/' + (panel === 'menu' ? '' : 'collection/') + path
      link.textContent = label
      items.append(link)
    }
  }
  if (opening) dialog.showModal()
  else close.focus({preventScroll:true})
  drawer.scrollTop = 0
  if (opening && side && !motion.matches) {
    const rows = panel === 'cart' ? [cart] : [form, ...items.children]
    entrance = gsap.timeline()
      .fromTo(dialog, {opacity: 0}, {opacity: 1, duration: .2}, 0)
      .fromTo(drawer, {xPercent: direction * 100}, {
        xPercent: 0, duration: .53, ease: 'expo.out',
      }, 0)
      .fromTo([drawer.querySelector('.bar'), ...rows], {
        opacity: 0, x: direction * 22,
      }, {
        opacity: 1, x: 0, stagger: .033, duration: .32, ease: 'power2.out',
      }, .085)
  }
}

function closePanel() {
  if (closing || !dialog.open) return
  closing = true
  entrance?.pause()
  const finish = () => {
    dialog.close()
    entrance?.revert()
    entrance = null
    closing = false
    clearTimeout(loadTimeout)
    content.querySelector('iframe')?.remove()
    gsap.set(drawer, {clearProps: 'transform'})
    gsap.set(dialog, {clearProps: 'opacity'})
  }
  if (!dialog.classList.contains('side') || motion.matches) finish()
  else gsap.timeline({onComplete: finish})
    .to(drawer, {xPercent: direction * 100, duration: .32, ease: 'power3.inOut'})
    .to(dialog, {opacity: 0, duration: .21, ease: 'sine.in'}, .11)
}
document.querySelectorAll('[data-panel]').forEach(button => {
  button.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    openPanel(button.dataset.panel)
  }
})
close.onclick = closePanel
dialog.oncancel = e => { e.preventDefault(); closePanel() }
dialog.onclick = e => { if (e.target === dialog) closePanel() }
// On phones crossfade captures of the same shader without allocating a WebGL context.
const mobile = matchMedia('(pointer: coarse), (max-width: 800px)')
gsap.matchMedia().add(mobile.media, () => {
  const bg = document.querySelector('#background')
  const frames = Array.from({length: 4}, (_, i) => {
    const frame = new Image()
    frame.alt = ''
    frame.src = import.meta.env.BASE_URL + 'ambient-' + i + '.jpg'
    bg.append(frame)
    return frame
  })
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const loop = gsap.timeline({repeat: -1, yoyo: true, defaults: {duration: 4, ease: 'sine.inOut'}})
    for (const frame of frames.slice(1)) loop.to(frame, {opacity: 1})
    // Give the scroll scene exclusive use of the frame while the finger is moving.
    const pause = () => loop.pause()
    const resume = () => {
      if (!document.hidden && !dialog.open && !ScrollTrigger.isScrolling() &&
          (ScrollTrigger.getById('store-story')?.progress ?? 0) < .9) loop.resume()
      else loop.pause()
    }
    ScrollTrigger.addEventListener('scrollStart', pause)
    ScrollTrigger.addEventListener('scrollEnd', resume)
    document.addEventListener('visibilitychange', resume)
    const observer = new MutationObserver(resume)
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    resume()
    return () => {
      observer.disconnect()
      ScrollTrigger.removeEventListener('scrollStart', pause)
      ScrollTrigger.removeEventListener('scrollEnd', resume)
      document.removeEventListener('visibilitychange', resume)
    }
  })
  return () => {
    media.revert()
    frames.forEach(frame => frame.remove())
  }
})
async function updateMotion() {
  if (motion.matches || mobile.matches) return
  if (document.createElement("canvas").getContext("webgl2")) {
    await import('./main.jsx')
  }
}
mobile.addEventListener('change', updateMotion)
motion.addEventListener('change', updateMotion)
updateMotion()
import './transition.js'

import './reviews.js'
