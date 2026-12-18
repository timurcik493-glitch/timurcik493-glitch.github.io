import { Link } from 'react-router-dom'
import { links } from '../data/navigation.js'

export default function MobileMenu({ onClose }) {
  return (
    <nav className="mobile-nav" aria-label="Мобильная навигация">
      <Link to="/" onClick={onClose}>
        Главная
      </Link>
      {links.map(({ to, title }) => (
        <Link key={to} to={to} onClick={onClose}>
          {title}
        </Link>
      ))}
    </nav>
  )
}
