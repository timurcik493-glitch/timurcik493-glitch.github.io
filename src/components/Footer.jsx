import { Link } from 'react-router-dom'
import { categories, links } from '../data/navigation.js'
import Brand from './Brand.jsx'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap columns">
        <div className="signature">
          <Brand />
          <p>Готовить — значит создавать.</p>
        </div>
        <nav aria-label="Рецепты по времени дня">
          <h2 className="label">За столом</h2>
          {Object.entries(categories).map(([id, title]) => (
            <Link key={id} to={'/' + id}>
              {title}
            </Link>
          ))}
        </nav>
        <nav aria-label="О проекте">
          <h2 className="label">Журнал</h2>
          {links.map(({ to, title }) => (
            <Link key={to} to={to}>
              {title}
            </Link>
          ))}
        </nav>
      </div>
      <div className="wrap tail">
        <span>© Румянец · 2026</span>
        <a
          href="#content"
          onClick={(e) => {
            e.preventDefault()
            document.querySelector('main').focus({ preventScroll: true })
            window.scrollTo({
              top: 0,
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          }}
        >
          Наверх
        </a>
      </div>
    </footer>
  )
}
