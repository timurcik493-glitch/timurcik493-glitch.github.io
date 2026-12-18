import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { byId, pad } from '../data/catalog.js'
import { gsap } from '../hooks/useCinema.js'
import Atmosphere from './Atmosphere.jsx'
import Icon from './Icon.jsx'

// Необязательный файл обнаруживается при сборке, без пробного сетевого запроса.
const film = Object.keys(import.meta.glob('/public/media/hero.mp4')).length > 0
const covers = [
  { id: 11, image: 'ribay', props: ['rosemary', 'chilli', 'pepper', 'garlic'] },
  { id: 7, image: 'spaghetti', props: ['leaf', 'garlic', 'pepper', 'leaf'] },
  { id: 12, image: 'burger', props: ['tomato', 'chilli', 'pepper', 'leaf'] },
]

export default function Hero({ still, paused, onPause, reduced }) {
  const ref = useRef(null)
  const [index, setIndex] = useState(0)
  const { id, image, props } = covers[index]
  const dish = byId[id]

  useLayoutEffect(() => {
    if (still) return
    const node = ref.current
    let move, reset
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: node, start: 'top top', end: 'bottom top', scrub: true },
      })
      timeline
        .to('.masthead', { yPercent: -100, xPercent: -10, opacity: 0 }, 0)
        .to('.stage', { scale: 1.38, rotation: 11, yPercent: 31 }, 0)
        .to('.dust', { yPercent: -20, rotate: -9 }, 0)
        .to('.lead', { yPercent: -20, opacity: 0 }, 0)
      if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
      const layers = [
        ['.plate-position', 14],
        ['.object-0', 37],
        ['.object-1', 56],
        ['.object-2', 23],
        ['.object-3', 44],
        ['.type-field', -8],
      ].map(([selector, distance]) => {
        const el = node.querySelector(selector)
        const settings = { duration: 0.85, ease: 'power3.out' }
        const x = gsap.quickTo(el, 'x', settings)
        const y = gsap.quickTo(el, 'y', settings)
        return (u, v) => {
          x(u * distance)
          y(v * distance)
        }
      })
      move = (e) => layers.forEach((fn) => fn(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5))
      reset = () => layers.forEach((fn) => fn(0, 0))
      node.addEventListener('pointermove', move)
      node.addEventListener('pointerleave', reset)
    }, node)
    return () => {
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', reset)
      ctx.revert()
    }
  }, [still])

  function explore(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const node = document.getElementById('assembly')
    if (!node) return
    event.preventDefault()
    node.focus({ preventScroll: true })
    node.scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
  }
  const change = (delta) => setIndex((i) => (i + delta + covers.length) % covers.length)
  return (
    <section className={'cover grain dish-' + image} ref={ref} aria-label="Румянец">
      <div className="spot" aria-hidden="true" />
      {film && !still && (
        <video
          className="film"
          aria-hidden="true"
          src="/media/hero.mp4"
          autoPlay
          loop
          muted
          playsInline
          onError={(e) => {
            e.currentTarget.hidden = true
          }}
        />
      )}
      <div className="type-field" aria-hidden="true">
        <svg className="masthead" viewBox="0 0 1400 240" preserveAspectRatio="none">
          <text x="0" y="209" textLength="1390" lengthAdjust="spacingAndGlyphs" fill="currentColor">
            РУМЯНЕЦ
          </text>
        </svg>
      </div>
      <div className="stage">
        <div className="plate-position">
          <Link
            className="plate"
            key={image}
            to={'/recipe/' + id}
            aria-label={'Открыть рецепт — ' + dish.title}
          >
            <picture>
              {id === 11 && <source media="(max-width: 700px)" srcSet="/media/ribay-small.webp" />}
              <img alt={dish.title} src={'/media/' + image + '.webp'} fetchPriority="high" />
            </picture>
          </Link>
        </div>
      </div>
      <Atmosphere still={still} />
      <div className="dust" aria-hidden="true">
        {props.map((name, i) => (
          <div key={i} className={'object object-' + i}>
            <img key={name} className={name} src={'/media/objects/' + name + '.webp'} alt="" />
          </div>
        ))}
      </div>
      <div className="lead">
        <h1 className="poster">
          <span>Вкус</span> <span>начинается</span> <span>с огня.</span>
        </h1>
        <p>Исследуй. Готовь. Создавай.</p>
        <div className="cover-links">
          <Link className="cta" data-magnet to="/recipes">
            Смотреть рецепты
          </Link>
          <a className="discover" href="#assembly" onClick={explore}>
            <span>
              <Icon name="play" filled />
            </span>
            Открыть гастрономию
          </a>
        </div>
      </div>
      <div className="cover-bottom">
        <div className="pace">
          {!reduced && (
            <button
              className="icon pause"
              aria-label={paused ? 'Включить анимацию' : 'Остановить анимацию'}
              onClick={onPause}
            >
              {paused ? (
                <Icon name="play" filled />
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M5 4h3v12H5zM12 4h3v12h-3z" />
                </svg>
              )}
            </button>
          )}
          <a href="#assembly" onClick={explore} className="scroll-hint label">
            <i />
            Листайте вниз
          </a>
        </div>
        <div className="slide-controls" role="group" aria-label="Блюда на обложке">
          <div className="slide-info" aria-live="polite" aria-atomic="true">
            <Link to={'/recipe/' + id}>{dish.title}</Link>
            <small>
              {dish.totalTime} мин <i /> {dish.level}
            </small>
          </div>
          <span className="counter">
            {pad(index + 1)} <b>/</b> <span>{pad(covers.length)}</span>
          </span>
          <button className="icon rev" onClick={() => change(-1)} aria-label="Предыдущее блюдо">
            <Icon name="next" />
          </button>
          <button className="icon" onClick={() => change(1)} aria-label="Следующее блюдо">
            <Icon name="next" />
          </button>
        </div>
      </div>
    </section>
  )
}
