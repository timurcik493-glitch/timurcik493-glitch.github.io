import { useState } from 'react'
import { Link } from 'react-router-dom'
import { pad } from '../data/catalog.js'
import Atmosphere from './Atmosphere.jsx'
import Icon from './Icon.jsx'

const chapters = [
  [
    'sear',
    'Реакция Майяра',
    'Между корочкой и паром',
    'Когда поверхность подсыхает и нагревается, сахара вступают в реакцию с аминокислотами. Так рождаются румяный цвет и аромат жареного мяса. Промокни стейк и оставь между кусками место, чтобы пар уходил.',
    11,
  ],
  [
    'heat',
    'Температура',
    'Поймай момент',
    'Для сырников нужен средний огонь. Брось в масло крошку теста. Вокруг неё должны появиться мелкие пузырьки. Если крошка сразу темнеет, убавь нагрев, иначе корочка подгорит раньше, чем прогреется середина.',
    1,
  ],
  [
    'caramel',
    'Карамелизация',
    'От мёда до янтаря',
    'При сильном нагреве сахар сам меняет цвет и аромат. В светлой карамели больше сладости, в тёмной заметна горчинка. Для тарта сними сироп с огня на стадии янтаря. Дно ещё отдаст ему немного тепла.',
    14,
  ],
  [
    'knife',
    'Работа с ножом',
    'Точность в пальцах',
    'Подложи под доску влажное полотенце, чтобы она не ездила. Подогни кончики пальцев руки, которая держит зелень. Боковая поверхность лезвия скользит вдоль костяшек, а режущая кромка остаётся ниже них.',
    17,
  ],
  [
    'spices',
    'Баланс вкуса',
    'Попробуй ещё раз',
    'У горячей фасоли густой землистый вкус. Зира усиливает его, а несколько капель лайма добавляют свежести. Раздели начинку на две ложки и добавь сок только в одну. Сравни, как изменилась сладость.',
    15,
  ],
]
export default function ChefStory({ still }) {
  const [index, set] = useState(0)
  const [src, , title, body, id] = chapters[index]
  return (
    <section className="chef grain" id="chef" tabIndex={-1} aria-labelledby="theory-title">
      <div className="footage">
        <img
          key={src}
          src={src === 'heat' ? '/media/hero.jpg' : '/media/lab/' + src + '.webp'}
          loading="lazy"
          alt=""
        />
      </div>
      <Atmosphere still={still || index > 1} mode={index ? 'dry' : 'sear'} />
      <div className="overline folio">Шеф и теория</div>
      <h2 className="poster" id="theory-title" data-enter>
        Не просто еда.
        <br />
        <span>Искусство вкуса.</span>
      </h2>
      <div className="lesson">
        <div className="chapters" role="group" aria-label="Темы">
          {chapters.map(([key, label], i) => (
            <button key={key} aria-pressed={i === index} onClick={() => set(i)}>
              <span>{pad(i + 1)}</span>
              {label}
            </button>
          ))}
        </div>
        <div className="lesson-copy" aria-live="polite">
          <div key={src}>
            <h3>{title}</h3>
            <p>{body}</p>
            <Link className="underline" to={'/recipe/' + id}>
              К рецепту
            </Link>
          </div>
          <button
            className="icon"
            aria-label="Следующая техника"
            onClick={() => set((index + 1) % chapters.length)}
          >
            <Icon name="next" />
          </button>
        </div>
      </div>
    </section>
  )
}
