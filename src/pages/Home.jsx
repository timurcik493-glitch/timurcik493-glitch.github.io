import { useLayoutEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePage } from '../hooks/usePage.js'
import { useReducedMotion, useReveal, gsap } from '../hooks/useCinema.js'
import Hero from '../components/Hero.jsx'
import Assembly from '../components/Assembly.jsx'
import { Catalog } from '../components/Catalog.jsx'
import ChefStory from '../components/ChefStory.jsx'
import World from '../components/World.jsx'
import Stamp from '../components/Stamp.jsx'
import { dishes, countries, sections } from '../data/catalog.js'
import '../styles/home.css'

const numbers = [
  [dishes.length, 'рецептов'],
  [Object.keys(sections).length, 'разделов'],
  [countries.length, 'направлений'],
  [Math.round(dishes.reduce((n, r) => n + r.totalTime, 0) / dishes.length), 'минут в среднем'],
]

export default function Home() {
  usePage('Румянец')
  const ref = useRef(null)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  const still = reduced || paused
  useReveal(ref, still)
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ scrollTrigger: { trigger: '.stats', start: 'top 93%', once: true } })
      numbers.forEach(([value], i) => {
        timeline.fromTo(
          '.stat-' + i,
          { textContent: 0 },
          {
            textContent: value,
            snap: { textContent: 1 },
            ease: 'power2.out',
            duration: 1.15,
          },
          i * 0.08,
        )
      })
      gsap.to('.finale img', {
        yPercent: (i) => (i % 2 ? -75 : 55),
        rotation: (i) => (i % 2 ? 38 : -35),
        ease: 'none',
        scrollTrigger: { trigger: '.finale', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      gsap.fromTo(
        '.panorama',
        { yPercent: -8 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: '.atlas', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
      gsap.fromTo(
        '.footage',
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: '.chef', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [still])
  return (
    <div className={'cinema' + (still ? ' paused' : '')} ref={ref}>
      <Hero still={still} reduced={reduced} paused={paused} onPause={() => setPaused((p) => !p)} />
      <Assembly still={still} />
      <div className="ribbon" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <span>Соль по вкусу</span>
            <i />
            Лови момент
            <i />
            <span>До золотистой корочки</span>
            <i />
          </div>
        ))}
      </div>
      <Catalog home />
      <ChefStory still={still} />
      <World />
      <div className="stats">
        {numbers.map(([n, label], i) => (
          <p key={label}>
            <b aria-hidden="true" className={'stat-' + i}>
              {n}
            </b>
            <span className="sr">{n} </span>
            {label}
          </p>
        ))}
        <Stamp />
      </div>
      <section className="finale grain" aria-labelledby="last-title">
        <h2 className="poster" id="last-title" data-enter>
          Готовь.
          <br />
          Экспериментируй.
          <br />
          <em className="script">Создавай.</em>
        </h2>
        {['tomato', 'rosemary', 'chilli', 'leaf'].map((name) => (
          <img key={name} className={name} loading="lazy" src={'/media/objects/' + name + '.webp'} alt="" />
        ))}
        <Link to="/recipes" className="cta dark" data-magnet>
          Смотреть рецепты
        </Link>
      </section>
    </div>
  )
}
