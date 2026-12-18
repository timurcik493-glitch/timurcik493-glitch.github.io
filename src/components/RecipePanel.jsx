import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { dishes, matches } from '../data/catalog.js'
import { useSaved } from '../hooks/useSaved.js'

export function Save({ recipe, label = false }) {
  const { ids, toggle } = useSaved()
  const selected = ids.includes(recipe.id)
  return (
    <button
      type="button"
      className={label ? 'save-long' : 'icon heart'}
      aria-pressed={selected}
      aria-label={'В избранное — ' + recipe.title}
      onClick={() => toggle(recipe.id)}
    >
      <Icon name="saved" filled={selected} />
      {label && (selected ? 'В избранном' : 'В избранное')}
    </button>
  )
}

export default function RecipePanel({ panel, onClose }) {
  const [query, setQuery] = useState('')
  const { ids, temporary } = useSaved()
  const search = panel === 'search'
  const items = dishes.filter((recipe) => (search ? matches(recipe, query) : ids.includes(recipe.id)))
  return (
    <>
      {temporary && <p role="status">Избранное сохранится до перезагрузки страницы.</p>}
      {search && (
        <input
          type="search"
          aria-label="Блюдо или ингредиент"
          placeholder="Например, сырники"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}
      {!items.length && (
        <p role="status">
          {search
            ? 'Ничего не нашли. Попробуй другое название.'
            : 'Пока пусто. Нажми на сердце рядом с рецептом, чтобы сохранить его здесь.'}
        </p>
      )}
      {items.map((recipe) => (
        <div className="result" key={recipe.id}>
          <Link to={'/recipe/' + recipe.id} onClick={onClose}>
            <img src={recipe.image} loading="lazy" alt="" />
            <span>
              {recipe.title}
              <small>
                {recipe.totalTime} мин · {recipe.level}
              </small>
            </span>
          </Link>
          <Save recipe={recipe} />
        </div>
      ))}
    </>
  )
}
