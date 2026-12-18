import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { countries, sections, levels, dishes, byId, matches, pad } from '../data/catalog.js'
import { categories } from '../data/navigation.js'
import { ScrollTrigger } from '../hooks/useCinema.js'
import { Save } from './RecipePanel.jsx'
import Icon from './Icon.jsx'
import '../styles/catalog.css'

const editions = {
  breakfast: [1, 'Тихое утро', 'Творог, тёплая груша и чашка матча. Первые ароматы на кухне.'],
  lunch: [4, 'В середине дня', 'Суп на медленном огне или рисовые треугольники с собой.'],
  dinner: [11, 'После заката', 'Накрывай стол. Сегодня в меню стейк с розмарином и паста с лимоном.'],
  snacks: [10, 'На один укус', 'Собери стол из маленьких тарелок. Начни с хрустящих тостов.'],
}
const remembered = new Map()
const blank = { query: '', tag: '', country: '', level: '', time: '', expanded: false }

export function Catalog({ category, home = false }) {
  const { key, search } = useLocation()
  const country = new URLSearchParams(search).get('country')
  const initial = countries.some((c) => c.key === country) ? country : ''
  return <Selection home={home} category={category} key={key} entry={key} initial={initial} />
}

function Selection({ home, category, entry, initial }) {
  const [values, set] = useState(
    () => remembered.get(entry) || { ...blank, country: initial, tag: initial ? 'world' : '' },
  )
  const { query, tag, country, time, level, expanded } = values
  const destination = countries.find((c) => c.key === country)
  const all = dishes.filter(
    (r) =>
      (!category || category === r.category) &&
      (!tag || r.tags.includes(tag)) &&
      (!time || r.totalTime <= Number(time)) &&
      (!level || r.level === level) &&
      (!destination || destination.ids.includes(r.id)) &&
      matches(r, query),
  )
  const visible = home && !expanded ? all.slice(0, 5) : all
  const Heading = home ? 'h2' : 'h1'
  const firstMore = useRef(null)
  const update = (changes) => {
    const next = { ...values, ...changes }
    set(next)
    if (remembered.size > 50) remembered.delete(remembered.keys().next().value)
    remembered.set(entry, next)
  }
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(frame)
  }, [visible.length, tag])
  const active = query || tag || level || time
  const edition = editions[category]
  return (
    <section
      className={'catalog' + (home ? ' inset' : '') + (edition ? ' edition ' + category : '')}
      id="catalog"
      tabIndex={-1}
      aria-labelledby="catalog-title"
    >
      {edition && (
        <div className="day-cover">
          <div>
            <p className="folio">{edition[1]}</p>
            <h1 id="catalog-title">{categories[category]}</h1>
            <p>{edition[2]}</p>
          </div>
          <Link to={'/recipe/' + edition[0]}>
            <img alt={byId[edition[0]].title} src={byId[edition[0]].image} />
          </Link>
        </div>
      )}
      <div className="wrap">
        <div className="catalog-top">
          {!edition && (
            <Heading className="poster" id="catalog-title" data-enter={home ? '' : undefined}>
              Территория <em className="script">вкуса</em>
            </Heading>
          )}
          <div className="finder">
            <Icon name="search" />
            <input
              type="search"
              placeholder="Блюдо или ингредиент"
              aria-label="Поиск по блюду или ингредиенту"
              value={query}
              onChange={(e) => update({ query: e.target.value })}
            />
          </div>
        </div>
        {!category && (
          <div className="tags" role="group" aria-label="Категории блюд">
            {Object.entries({ '': 'Все', ...sections }).map(([key, name]) => (
              <button
                type="button"
                aria-pressed={tag === key}
                key={key}
                onClick={() => update({ tag: key, country: '' })}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        {category && (
          <nav className="tags" aria-label="Приём пищи">
            <Link to="/recipes">Все рецепты</Link>
            {Object.entries(categories).map(([id, name]) => (
              <Link key={id} aria-current={id === category ? 'page' : undefined} to={'/' + id}>
                {name}
              </Link>
            ))}
          </nav>
        )}
        <div className="criteria">
          <Select title="Сложность" value={level} change={(level) => update({ level })}>
            {levels.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </Select>
          <Select title="Время" value={time} change={(time) => update({ time })}>
            {[10, 15, 20, 30, 45, 70].map((t) => (
              <option value={t} key={t}>
                До {t} мин
              </option>
            ))}
          </Select>
          {tag === 'world' && (
            <Select title="Все кухни" value={country} change={(country) => update({ country })}>
              {countries.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name}
                </option>
              ))}
            </Select>
          )}
          {active && (
            <button className="clear" onClick={() => update(blank)}>
              Сбросить
            </button>
          )}
          <span role="status">Найдено {pad(all.length)}</span>
        </div>
        <div className="journal">
          {visible.map((r, i) => (
            <article key={r.id} className={'entry entry-' + (i % 5)}>
              <Link to={'/recipe/' + r.id} ref={i === 5 ? firstMore : null}>
                <div className="shot">
                  <img src={r.image} loading="lazy" decoding="async" alt="" className={'photo-' + r.id} />
                  <div className="entry-details">
                    <Icon name="clock" />
                    {r.totalTime} мин <span>·</span> {r.level}
                  </div>
                </div>
                <div className="entry-caption">
                  <span aria-hidden="true">{pad(i + 1)}</span>
                  <h3>{r.title}</h3>
                  <Icon name="next" />
                </div>
              </Link>
              <Save recipe={r} />
            </article>
          ))}
        </div>
        {!all.length && (
          <div className="empty">
            <p>Таких рецептов пока нет.</p>
            <button className="underline" onClick={() => update(blank)}>
              Очистить фильтры
            </button>
          </div>
        )}
        {visible.length < all.length && (
          <button
            className="more cta dark"
            data-magnet
            onClick={() => {
              update({ expanded: true })
              requestAnimationFrame(() => firstMore.current?.focus({ preventScroll: true }))
            }}
          >
            Показать ещё {all.length - visible.length}
          </button>
        )}
      </div>
    </section>
  )
}

function Select({ title, children, value, change }) {
  return (
    <label className="picker">
      <select aria-label={title} value={value} onChange={(e) => change(e.target.value)}>
        <option value="">{title}</option>
        {children}
      </select>
      <Icon name="chevron" />
    </label>
  )
}
