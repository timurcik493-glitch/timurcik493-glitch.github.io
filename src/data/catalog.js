import { recipes } from './recipes.js'

export const sections = {
  breakfast: 'Завтраки',
  main: 'Основные блюда',
  salad: 'Салаты',
  snack: 'Закуски',
  pasta: 'Паста',
  dessert: 'Десерты',
  drink: 'Напитки',
  world: 'Кухни мира',
}
export const levels = ['Легко', 'Средне', 'Сложно']
export const countries = [
  [
    'italy',
    'Италия',
    [7, 10, 8],
    'Лимонная цедра, рикотта и горячая паста. Три способа устроить ужин на итальянский лад.',
  ],
  [
    'japan',
    'Япония',
    [13, 18],
    'Упругие зёрна риса, хруст нори и прохладная матча. Два тихих ритуала для утра.',
  ],
  [
    'france',
    'Франция',
    [14],
    'Тарт, который пекут вверх дном. Всё ради карамели, пропитавшей яблоки до сердцевины.',
  ],
  [
    'mexico',
    'Мексика',
    [15],
    'Мягкая тортилья собирает вместе кремовый авокадо, фасоль и терпкий сок лайма.',
  ],
  [
    'asia',
    'Азия',
    [16, 13, 18],
    'От острого масла с чили до нежной чайной пены. Путешествие через кухни Восточной Азии.',
  ],
  [
    'caucasus',
    'Кавказ',
    [17],
    'Зелень охапками, тёртый орех и гранат. Собираем грузинские пхали к большому столу.',
  ],
].map(([key, name, ids, text]) => ({ key, name, ids, text }))

const groups = {
  breakfast: [1, 2, 3, 18],
  main: [11, 12, 4, 6, 7, 8, 13, 15],
  salad: [5, 16],
  snack: [9, 10, 16, 17],
  pasta: [7],
  dessert: [14, 1],
  drink: [18],
  world: [...new Set(countries.flatMap((c) => c.ids))],
}

const feature = recipes.find((r) => r.isFeatured)
export const byId = Object.fromEntries(
  recipes.map((r) => [
    r.id,
    {
      ...r,
      image: '/media/' + r.slug + ([1, 4, 7, 10].includes(r.id) ? '.jpg' : '.webp'),
      level: levels[r.id === 14 ? 2 : [1, 6, 7, 11, 12, 13, 17].includes(r.id) ? 1 : 0],
      tags: Object.keys(groups).filter((k) => groups[k].includes(r.id)),
    },
  ]),
)
const picks = [7, 13, 14, feature.id, 15, 11, 17, 18, 12]
export const dishes = [...new Set([...picks, ...recipes.map((r) => r.id)])].map((id) => byId[id])

function clean(text) {
  return text.toLowerCase().replaceAll('ё', 'е').trim()
}

export function matches(r, query) {
  const values = [
    r.title,
    ...r.ingredients.map((i) => i.name),
    ...r.tags.map((k) => sections[k]),
    ...countries.filter((c) => c.ids.includes(r.id)).map((c) => c.name),
  ]
  const haystack = clean(values.join(' '))
  return clean(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word))
}

export const pad = (n) => String(n).padStart(2, '0')
