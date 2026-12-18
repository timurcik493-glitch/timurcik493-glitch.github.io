import { useSaved } from '../hooks/useSaved.js'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { links } from '../data/navigation.js'
import Icon from './Icon.jsx'
import Brand from './Brand.jsx'
import MobileMenu from './MobileMenu.jsx'
import RecipePanel from './RecipePanel.jsx'

const titles = { search: 'Поиск рецептов', saved: 'Избранное', menu: 'Меню' }

export default function Header() {
  const [panel, setPanel] = useState(null)
  const { ids } = useSaved()
  const dialog = useRef(null)
  const close = () => setPanel(null)

  useLayoutEffect(() => {
    if (!panel) return
    const node = dialog.current
    const wide = window.matchMedia('(min-width: 768px)')
    const resize = () => {
      if (panel === 'menu' && wide.matches) setPanel(null)
    }
    node.showModal()
    document.documentElement.classList.add('locked')
    node.querySelector('input')?.focus()
    const back = () => setPanel(null)
    window.addEventListener('popstate', back)
    wide.addEventListener('change', resize)
    return () => {
      window.removeEventListener('popstate', back)
      wide.removeEventListener('change', resize)
      document.documentElement.classList.remove('locked')
      node.close()
    }
  }, [panel])

  return (
    <header className="site-header">
      <div className="wrap bar">
        <Brand />
        <nav className="desktop-nav" aria-label="Основная навигация">
          {links.map(({ to, title }) => (
            <Link key={to} to={to}>
              {title}
            </Link>
          ))}
        </nav>
        <div className="tools">
          {Object.entries(titles).map(([id, title]) => (
            <button
              type="button"
              className={'icon ' + id}
              key={id}
              aria-label={id === 'menu' ? 'Открыть меню' : title}
              aria-haspopup="dialog"
              aria-controls="header-dialog"
              aria-expanded={panel === id}
              onClick={() => setPanel(id)}
            >
              <Icon name={id} />
              {id === 'saved' && ids.length > 0 && <sup>{ids.length}</sup>}
            </button>
          ))}
        </div>
      </div>
      <dialog
        data-lenis-prevent
        id="header-dialog"
        ref={dialog}
        aria-labelledby="panel-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            close()
          }
        }}
        onCancel={(event) => {
          event.preventDefault()
          close()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        <div className="sheet">
          <div className="sheet-head">
            <h2 id="panel-title">{titles[panel]}</h2>
            <button type="button" className="icon" aria-label="Закрыть" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          {panel === 'menu' && <MobileMenu onClose={close} />}
          {panel && panel !== 'menu' && <RecipePanel key={panel} panel={panel} onClose={close} />}
        </div>
      </dialog>
    </header>
  )
}
