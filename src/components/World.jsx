import { useState } from 'react'
import { Link } from 'react-router-dom'
import { byId, countries, pad } from '../data/catalog.js'
export default function World() {
  const [index, set] = useState(0)
  const { name, key, ids, text } = countries[index]
  const dish = byId[ids[0]]
  return (
    <section className={'atlas grain ' + key} id="world" tabIndex={-1} aria-labelledby="atlas-title">
      <div className="panorama" aria-hidden="true">
        <img key={key} alt="" loading="lazy" src={'/media/atlas/' + key + '.webp'} />
      </div>
      <div className="atlas-bar">
        <h2 className="folio" id="atlas-title">
          Кухни мира
        </h2>
        <span className="label">
          {pad(index + 1)} / {pad(countries.length)}
        </span>
      </div>
      <div className="atlas-stage" aria-live="polite">
        <div className="atlas-copy" key={key}>
          <h3>{name}</h3>
          <p>{text}</p>
          <Link data-magnet className="cta" to={'/recipes?country=' + key}>
            Открыть подборку
          </Link>
        </div>
        <Link key={dish.id} className="atlas-photo" to={'/recipe/' + dish.id}>
          <img src={dish.image} loading="lazy" alt="" />
          <span>{dish.title}</span>
        </Link>
      </div>
      <div className="atlas-nav" role="group" aria-label="Выбор кухни">
        {countries.map((country, i) => (
          <button key={country.key} aria-pressed={index === i} onClick={() => set(i)}>
            {country.name}
          </button>
        ))}
      </div>
    </section>
  )
}
