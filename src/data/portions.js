const forms = [
  ['лист', 'листа', 'листьев'],
  ['щепотка', 'щепотки', 'щепоток'],
  ['зубчик', 'зубчика', 'зубчиков'],
  ['веточка', 'веточки', 'веточек'],
  ['головка', 'головки', 'головок'],
  ['порция', 'порции', 'порций'],
]

export function inflect(n, word) {
  const options = forms.find((row) => row.includes(word))
  if (!options) return word
  if (!Number.isInteger(n)) return options[1]
  if (n % 100 > 10 && n % 100 < 15) return options[2]
  return options[n % 10 === 1 ? 0 : n % 10 > 1 && n % 10 < 5 ? 1 : 2]
}

export function amountFor(amount, portions, base) {
  const found = /^(½|[0-9]+(?:[.,][0-9]+)?) (.+)$/.exec(amount)
  if (!found) return amount
  const n = ((found[1] === '½' ? 0.5 : Number(found[1].replace(',', '.'))) * portions) / base
  const fractions = { 25: '¼', 50: '½', 75: '¾', 33: '⅓', 67: '⅔' }
  const part = fractions[Math.round((n % 1) * 100)]
  const value =
    part && !['г', 'мл'].includes(found[2])
      ? (Math.floor(n) || '') + part
      : n.toLocaleString('ru-RU', { maximumFractionDigits: 2 })
  return value + ' ' + inflect(n, found[2])
}
