import rawWords from '../assets/n2words.txt?raw'

function parse(raw) {
  const words = []
  for (const line of raw.trim().split('\n')) {
    const body = line.trim().replace(/^\d+\s+/, '').trim()
    if (!body) continue
    // reading in「」
    const rm = body.match(/「([^」]+)」/)
    const reading = rm ? rm[1] : null
    // word = text before【, strip「reading」
    const bi = body.indexOf('【')
    const rawW = (bi > 0 ? body.slice(0, bi) : body).replace(/「[^」]+」/, '').trim()
    // pos tags
    const tags = (body.match(/【[^】]+】/g) || []).map(t => t.slice(1, -1)).join('·')
    // meaning = text after last】
    const li = body.lastIndexOf('】')
    const meaning = li >= 0 ? body.slice(li + 1).trim() : ''
    if (rawW && meaning) {
      words.push({ id: words.length, word: rawW, reading: reading || rawW, pos: tags, meaning })
    }
  }
  return words
}

export const n2words = parse(rawWords)

export const TOTAL_DAYS = 15

export const dayPlan = Array.from({ length: TOTAL_DAYS }, (_, i) => {
  const s = Math.round((i * n2words.length) / TOTAL_DAYS)
  const e = Math.round(((i + 1) * n2words.length) / TOTAL_DAYS)
  return { day: i + 1, words: n2words.slice(s, e) }
})
