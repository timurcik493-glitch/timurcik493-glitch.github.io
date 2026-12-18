import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import 'lenis/dist/lenis.css'
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'

const media = window.matchMedia('(prefers-reduced-motion: reduce)')
const subscribe = (callback) => {
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => media.matches)
}

export function useReveal(ref, still) {
  useEffect(() => {
    if (still || !window.IntersectionObserver) return
    const nodes = [...ref.current.querySelectorAll('[data-enter]')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          target.classList.remove('waiting')
          io.unobserve(target)
        }
      },
      { rootMargin: '0px 0px -5% 0px' },
    )
    nodes.forEach((node) => {
      if (node.getBoundingClientRect().top > innerHeight) node.classList.add('waiting')
      io.observe(node)
    })
    return () => {
      io.disconnect()
      nodes.forEach((node) => node.classList.remove('waiting'))
    }
  }, [ref, still])
}

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

// Сенсорная прокрутка остаётся нативной. Для мыши используется единый такт GSAP.
export function useFlow() {
  const ref = useRef(null)
  const still = useReducedMotion()
  useLayoutEffect(() => {
    if (still || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const lenis = new Lenis({
      lerp: 0.145,
      autoRaf: false,
      stopInertiaOnNavigate: true,
      prevent: (el) =>
        el.tagName === 'DIALOG' ||
        el.tagName === 'SELECT' ||
        document.documentElement.classList.contains('locked'),
    })
    ref.current = lenis
    const tick = (t) => lenis.raf(t * 1000)
    const lock = new MutationObserver(() => {
      const locked = document.documentElement.classList.contains('locked')
      if (locked === lenis.isStopped) return
      if (locked) lenis.stop()
      else lenis.start()
    })
    lock.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    const move = (event) => {
      const button = event.target.closest?.('[data-magnet]')
      if (!button || event.pointerType !== 'mouse') return
      const box = button.getBoundingClientRect()
      gsap.to(button, {
        x: (event.clientX - box.left - box.width / 2) * 0.1,
        y: (event.clientY - box.top - box.height / 2) * 0.18,
        duration: 0.4,
        overwrite: 'auto',
      })
    }
    const leave = (event) => {
      const b = event.target.closest?.('[data-magnet]')
      if (b && !b.contains(event.relatedTarget)) gsap.to(b, { x: 0, y: 0, duration: 0.35, overwrite: true })
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerout', leave)
    return () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerout', leave)
      gsap.set('[data-magnet]', { clearProps: 'transform', overwrite: true })
      lock.disconnect()
      gsap.ticker.remove(tick)
      lenis.destroy()
      ref.current = null
    }
  }, [still])
  return ref
}
