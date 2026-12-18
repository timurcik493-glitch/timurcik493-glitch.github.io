import { useLayoutEffect, useMemo, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { useFlow } from '../hooks/useCinema.js'

const positions = new Map()
export default function Layout() {
  const location = useLocation()
  const action = useNavigationType()
  const main = useRef(null)
  const flow = useFlow()
  // При повторном монтировании эффекта позиция первой отрисовки не считается историей.
  const returnY = useMemo(() => action === 'POP' ? positions.get(location.key) : undefined, [location, action])
  useLayoutEffect(() => {
    const old = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => {
      history.scrollRestoration = old
    }
  }, [])

  useLayoutEffect(() => {
    const { hash, key } = location
    const target = hash && document.getElementById(hash.substring(1))
    const restore = returnY !== undefined
    const page = main.current
    const reveal = () => {
      const y = restore ? returnY : target ? target.getBoundingClientRect().top + scrollY : 0
      if (flow.current) {
        flow.current.resize()
        flow.current.scrollTo(y, { immediate: true, force: true })
      } else window.scrollTo(0, y)
    }
    reveal()
    const controller = new AbortController()
    if (target && !restore) {
      // Пересчитываем якорь только до первого пользовательского действия.
      const { signal } = controller
      const stop = () => controller.abort()
      for (const event of ['pointerdown', 'wheel', 'touchstart', 'keydown']) {
        window.addEventListener(event, stop, { once: true, passive: true, signal })
      }
      const align = () => {
        if (!signal.aborted && Math.abs(target.getBoundingClientRect().top) > 1) {
          target.scrollIntoView({ behavior: 'instant', block: 'start' })
        }
      }
      document.fonts?.ready.then(() => requestAnimationFrame(align))
      const watcher = window.ResizeObserver && new ResizeObserver(() => requestAnimationFrame(align))
      watcher?.observe(page)
      // Первый refresh ScrollTrigger восстанавливает прокрутку браузера.
      const afterRefresh = setTimeout(align, 450)
      const timer = setTimeout(stop, 2500)
      signal.addEventListener('abort', () => {
        watcher?.disconnect()
        clearTimeout(afterRefresh)
        clearTimeout(timer)
      }, { once: true })
    }
    if (target) target.focus({ preventScroll: true })
    else if (key !== 'default') page.focus({ preventScroll: true })
    return () => {
      controller.abort()
      if (positions.size > 60) positions.delete(positions.keys().next().value)
      positions.set(key, scrollY)
    }
  }, [location, returnY, flow])

  return (
    <>
      <a className="skip" href="#content">
        К содержанию
      </a>
      <Header />
      <main id="content" ref={main} tabIndex={-1}>
        <div key={location.pathname} className="page">
          <Outlet />
        </div>
      </main>
      <Footer />
    </>
  )
}
