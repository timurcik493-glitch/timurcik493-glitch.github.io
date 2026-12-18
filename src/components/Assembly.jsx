import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from '../hooks/useCinema.js'
import { byId } from '../data/catalog.js'

const burger = byId[12]
// Центры блюд заданы в системе координат макета 840 × 1806.
// Вращение и подъём происходят только на вложенном слое.
const layers = [
  ['Бриошь', 0, 23.4, -7, 351],
  ['Томат', 22, 36.1, 5, 244],
  ['Чеддер', 38, 43.3, -3, 220],
  ['Говядина', 53, 47.5, 2, 255],
  ['Салат', 71, 56.6, -4, 221],
  ['Соус', 86, 63.2, 4, 245],
]
export default function Assembly({ still }) {
  const scene = useRef(null)
  const [picked, choose] = useState(-1)
  const hints = [
    'Подрумянь срез бриоши на сухой сковороде. Тост дольше держит форму под соусом.',
    'Выбирай плотный томат. Промокни кружки, чтобы сок не потёк на булку.',
    'Положи чеддер на котлету за минуту до готовности. Сыр успеет обнять края.',
    'Сделай котлету чуть шире булочки. При жарке мясо сожмётся.',
    'Вымой и обсуши листья. Между соусом и котлетой они дольше сохранят хруст.',
    'Смешай майонез с кетчупом и добавь горчицу. Смажь только нижнюю половину булочки.',
  ]
  useLayoutEffect(() => {
    const node = scene.current
    if (still) return
    const mm = gsap.matchMedia()
    mm.add(
      '(min-height: 601px)',
      () => {
        const end = node.querySelector('.assembly-end')
        const start = node.querySelector('.assembly-intro')
        const ingredients = node.querySelector('.tower')
        const timeline = gsap.timeline({
          defaults: { ease: 'power1.inOut' },
          scrollTrigger: {
            trigger: node,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onUpdate(self) {
              end.inert = self.progress < 0.7
              start.inert = self.progress > 0.41
              ingredients.inert = self.progress > 0.25
            },
          },
        })
        end.inert = timeline.scrollTrigger.progress < 0.7
        timeline
          .to('.heat-halo', { opacity: 1, scale: 1, duration: 0.6 }, 0.22)
          .to('.callout', { opacity: 0, duration: 0.14, stagger: 0.045 }, 0.05)
          .to('.assembly-intro>div', { opacity: 0, yPercent: -23, duration: 0.27 }, 0.2)
          .fromTo(
            '.flavours span',
            { yPercent: 70, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.08, stagger: 0.045 },
            0.355,
          )
          .to('.flavours span', { opacity: 0, yPercent: -45, duration: 0.085, stagger: 0.035 }, 0.53)
          .to('.tower-inner', { scale: 1.52, duration: 0.54 }, 0.28)
          .to('.cast-shadow i', { opacity: 0.76, scaleX: 1.32, duration: 0.6 }, 0.15)
          .fromTo(
            '.assembly-end>div',
            { opacity: 0, yPercent: 14 },
            { opacity: 1, yPercent: 0, duration: 0.24 },
            0.62,
          )
          .to('.assembly-meter i', { scaleX: 1, duration: 1, ease: 'none' }, 0)
        layers.forEach(([, top, close, , height], i) => {
          timeline.to(
            '.slice-' + i,
            { yPercent: ((close - top) * 1806) / height, rotation: 0, duration: 0.5 },
            0.12 + (5 - i) * 0.045,
          )
        })
        return () => {
          end.inert = false
          start.inert = false
          ingredients.inert = false
        }
      },
      node,
    )
    return () => mm.revert()
  }, [still])
  return (
    <section
      id="assembly"
      className={'assembly' + (still ? ' static' : '')}
      ref={scene}
      tabIndex={-1}
      aria-label="Анатомия бургера"
    >
      <div className="workbench grain">
        <div className="heat-halo" aria-hidden="true" />
        <div className="assembly-intro">
          <div>
            <p className="folio">Анатомия блюда</p>
            <h2 className="poster">
              Слой <br />
              за <em className="script">слоем</em>
            </h2>
            <p className="description" aria-live="polite">
              {hints[picked] ||
                'Нажми на ингредиент, чтобы узнать его секрет. Листай вниз, чтобы собрать бургер.'}
            </p>
            {!still && (
              <a className="underline" href="#assembled">
                Собрать сразу
              </a>
            )}
          </div>
        </div>
        {!still && (
          <p className="flavours poster" aria-hidden="true">
            <span>Хруст.</span> <span>Жар.</span> <span className="script">Сочность.</span>
          </p>
        )}
        <div className="cast-shadow" aria-hidden="true">
          <i />
        </div>
        <div className="tower" role="group" aria-label="Секреты ингредиентов">
          <div className="tower-inner">
            {layers.map(([title, top, , rotation, height], i) => (
              <button
                key={title}
                type="button"
                onClick={() => choose((current) => (current === i ? -1 : i))}
                aria-pressed={i === picked}
                className={'slice slice-' + i}
                style={{ top: top + '%', transform: 'rotate(' + rotation + 'deg)', zIndex: 6 - i }}
              >
                <img
                  src={'/media/stack/' + i + '.webp'}
                  loading="lazy"
                  alt=""
                  width="840"
                  height={height}
                />
                <span className="callout label" style={{ transform: 'rotate(' + -rotation + 'deg)' }}>
                  {title}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="assembly-end">
          <div>
            <p className="folio">
              {burger.totalTime} мин · {burger.level}
            </p>
            <h2 className="poster">
              Бургер <br />
              <em className="script">с чеддером</em>
            </h2>
            <p className="description" aria-live="polite">
              {still && hints[picked] ? hints[picked] : burger.description}
            </p>
            <Link to="/recipe/12" className="cta dark" data-magnet>
              Открыть рецепт
            </Link>
          </div>
        </div>
        <div className="assembly-meter" aria-hidden="true">
          <i />
        </div>
      </div>
      <div id="assembled" />
    </section>
  )
}
