import { Link } from 'react-router-dom'
import { usePage } from '../hooks/usePage.js'
import { categories } from '../data/navigation.js'
import { Catalog } from '../components/Catalog.jsx'

export function About() {
  usePage('О проекте')
  return (
    <section className="about">
      <div className="about-photo grain">
        <img src="/media/lab/spices.webp" alt="Розмарин, соль и перец над каменной ступкой" />
      </div>
      <div>
        <span className="folio">О проекте</span>
        <h1 className="poster">
          Готовить —<br />
          значит
          <br />
          <em className="script">создавать.</em>
        </h1>
        <p>
          «Румянец» — журнал для домашней кухни. Мы разбираем знакомые блюда на детали. Почему сырники
          трескаются? В какой момент снимать карамель с огня? Иногда всё решает одна минута у плиты.
        </p>
        <p>
          Выбери рецепт, задай число порций и отмечай продукты по мере подготовки. В режиме готовки на
          экране останется один шаг. Любимые блюда сохранятся в этом браузере.
        </p>
        <Link className="cta" to="/recipes">
          Выбрать блюдо
        </Link>
      </div>
    </section>
  )
}

export function Category({ category }) {
  usePage(categories[category] || 'Рецепты', category || 'base')
  return <Catalog category={category} />
}

export function NotFound({ title = 'Страница не найдена' }) {
  usePage(title)
  return (
    <section className="not-found">
      <span className="folio">404</span>
      <h1 className="poster">{title}</h1>
      <Link to="/" className="cta">
        На главную
      </Link>
    </section>
  )
}
