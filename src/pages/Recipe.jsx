import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePage } from '../hooks/usePage.js'
import { useSaved } from '../hooks/useSaved.js'
import { byId, dishes, pad } from '../data/catalog.js'
import { categories } from '../data/navigation.js'
import { amountFor, inflect } from '../data/portions.js'
import { NotFound } from './Pages.jsx'
import Icon from '../components/Icon.jsx'
import { Save } from '../components/RecipePanel.jsx'
import '../styles/recipe.css'

export default function Recipe() {
  const { id } = useParams()
  return Object.hasOwn(byId, id) ? <Dish key={id} dish={byId[id]} /> : <NotFound title="Рецепт не найден" />
}

function Dish({ dish }) {
  usePage(dish.title, dish.category)
  const [portions, set] = useState(dish.servings)
  const [checked, mark] = useState([])
  const [step, start] = useState(null)
  const { temporary } = useSaved()
  const next = dishes[(dishes.indexOf(dish) + 1) % dishes.length]
  const ingredients = (
    <ul className="groceries">
      {dish.ingredients.map(({ name, amount }) => (
        <li key={name}>
          <label>
            <input
              type="checkbox"
              checked={checked.includes(name)}
              onChange={(event) => {
                mark(event.target.checked ? [...checked, name] : checked.filter((n) => n !== name))
              }}
            />
            <span>{name}</span>
            <strong>{amountFor(amount, portions, dish.servings)}</strong>
          </label>
        </li>
      ))}
    </ul>
  )
  return (
    <article className="detail">
      <div className="detail-head">
        <div className="detail-photo grain">
          <img className={'photo-' + dish.id} src={dish.image} fetchPriority="high" alt={dish.title} />
        </div>
        <div className="detail-copy">
          <nav aria-label="Хлебные крошки" className="crumbs">
            <Link to="/recipes">Все рецепты</Link>
            <span>/</span>
            <Link to={'/' + dish.category}>{categories[dish.category]}</Link>
          </nav>
          <h1>{dish.title}</h1>
          <p>{dish.description}</p>
          <ul className="facts">
            <li>
              <Icon name="clock" />
              {dish.totalTime} мин
            </li>
            <li>{dish.level}</li>
            <li>
              {portions} {inflect(portions, 'порция')}
            </li>
            <li>≈ {dish.kcal} ккал / порция</li>
          </ul>
          <div className="actions">
            <button type="button" className="cta" onClick={() => start(0)} data-magnet>
              <Icon name="play" filled />
              Режим готовки
            </button>
            <Save recipe={dish} label />
          </div>
          {temporary && <small role="status">Избранное сохранится до перезагрузки страницы.</small>}
        </div>
      </div>
      <div className="preparation wrap">
        <section className="ingredients" aria-label="Список ингредиентов">
          <h2 className="poster">Ингредиенты</h2>
          <div className="servings">
            <span>Порции</span>
            <button
              className="icon"
              disabled={portions === 1}
              aria-label="Уменьшить порции"
              onClick={() => set(portions - 1)}
            >
              −
            </button>
            <output>{portions}</output>
            <button
              className="icon"
              disabled={portions === 16}
              aria-label="Увеличить порции"
              onClick={() => set(portions + 1)}
            >
              +
            </button>
          </div>
          {ingredients}
          <div className="progress">
            <span role="status">
              Подготовлено {checked.length} из {dish.ingredients.length}
            </span>
            {checked.length > 0 && (
              <button className="clear" onClick={() => mark([])}>
                Снять отметки
              </button>
            )}
          </div>
        </section>
        <section className="steps" aria-label="Приготовление">
          <h2 className="poster">Как готовить</h2>
          <ol>
            {dish.steps.map(({ text, time, photo }, i) => (
              <li key={i}>
                <span>
                  {pad(i + 1)}
                  <small>{time} мин</small>
                </span>
                <div>
                  <p>{text}</p>
                  {photo && <img loading="lazy" src={'/media/lab/' + photo + '.webp'} alt="" />}
                  <button className="underline" onClick={() => start(i)}>
                    С этого шага
                  </button>
                </div>
              </li>
            ))}
          </ol>
          <aside className="tip">
            <h3 className="folio">Совет</h3>
            <p>{dish.tip}</p>
          </aside>
        </section>
      </div>
      <Link to={'/recipe/' + next.id} className="next-dish">
        <img loading="lazy" src={next.image} alt="" />
        <div>
          <span className="label">Следующий рецепт</span>
          <h2>{next.title}</h2>
        </div>
        <Icon name="next" />
      </Link>
      {step !== null && (
        <Cooking dish={dish} step={step} update={start} portions={portions}>
          {ingredients}
        </Cooking>
      )}
    </article>
  )
}

function Cooking({ dish, step, update, portions, children }) {
  const dialog = useRef(null)
  const phase = dish.steps[step]
  const last = step === dish.steps.length - 1
  const close = () => update(null)
  useLayoutEffect(() => {
    const node = dialog.current
    node.showModal()
    document.documentElement.classList.add('locked')
    return () => {
      node.close()
      document.documentElement.classList.remove('locked')
    }
  }, [])
  useLayoutEffect(() => {
    dialog.current.scrollTop = 0
  }, [step])
  return (
    <dialog
      className="cooking"
      data-lenis-prevent
      aria-label="Режим готовки"
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' && step) update(step - 1)
        if (event.key === 'ArrowRight' && !last) update(step + 1)
      }}
    >
      <div className="cook-bar">
        <span>{dish.title}</span>
        <button aria-label="Закрыть режим готовки" className="icon" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <progress value={step + 1} max={dish.steps.length} aria-label="Прогресс приготовления" />
      <div className="cook-step">
        <div aria-live="polite" aria-atomic="true">
          <h2 className="folio">
            Шаг {step + 1} из {dish.steps.length} · {phase.time} мин
          </h2>
          <p key={step}>{phase.text}</p>
        </div>
        <details>
          <summary>
            Ингредиенты · {portions} {inflect(portions, 'порция')}
          </summary>
          {children}
        </details>
      </div>
      <div className="cook-actions">
        <button disabled={!step} onClick={() => update(step - 1)}>
          Назад
        </button>
        <button className="cta" onClick={() => (last ? close() : update(step + 1))}>
          {last ? 'Завершить' : 'Дальше'}
        </button>
      </div>
    </dialog>
  )
}
