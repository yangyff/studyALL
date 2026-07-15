import { reactive } from 'vue'
import { n2words, TOTAL_DAYS } from '../data/n2words.js'
import { scheduleSave } from '../utils/api.js'

const KEY = 'n2_progress_v1'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

// 用服务器数据覆盖本地状态（bootstrap 时调用）
export function hydrateN2Progress(data) {
  Object.assign(state, data)
  localStorage.setItem(KEY, JSON.stringify(data))
}

function initial() {
  return {
    // wordId -> { box: 0-5, nextDay: 1, seenCount: 0, correct: 0, wrong: 0 }
    cards: {},
    // set of dayNums completed at least once
    completedDays: [],
    quizScores: {},     // dayNum -> score(0-100)
    startDate: null,    // ISO date string, set on first study
    currentDay: 1,
  }
}

const saved = load()
const state = reactive(saved || initial())

function save() {
  const data = {
    cards: state.cards,
    completedDays: state.completedDays,
    quizScores: state.quizScores,
    startDate: state.startDate,
    currentDay: state.currentDay,
  }
  localStorage.setItem(KEY, JSON.stringify(data))
  scheduleSave('n2', data)
}

function getCard(id) {
  if (!state.cards[id]) {
    state.cards[id] = { box: 0, nextDay: 1, seenCount: 0, correct: 0, wrong: 0 }
  }
  return state.cards[id]
}

// Leitner: box 0→1→2→3→4→5; box intervals [1,2,4,8,16,∞]
const BOX_INTERVAL = [1, 2, 4, 8, 16, 999]

export const n2Store = {
  get cards() { return state.cards },
  get completedDays() { return state.completedDays },
  get quizScores() { return state.quizScores },
  get startDate() { return state.startDate },
  get currentDay() { return state.currentDay },

  get totalWords() { return n2words.length },

  get masteredCount() {
    return Object.values(state.cards).filter(c => c.box >= 4).length
  },

  get seenCount() {
    return Object.values(state.cards).filter(c => c.seenCount > 0).length
  },

  get progressPercent() {
    return Math.round((this.masteredCount / n2words.length) * 100)
  },

  isDayCompleted(day) {
    return state.completedDays.includes(day)
  },

  isDayUnlocked(day) {
    if (day === 1) return true
    return state.completedDays.includes(day - 1)
  },

  getQuizScore(day) {
    return state.quizScores[day] ?? null
  },

  // Words to review today (due + new from this day's plan slice)
  getDayWords(day, allWords) {
    return allWords.slice(0, allWords.length)
  },

  // Words due for review on a given calendar-day offset
  getDueWords(dayOffset) {
    return n2words.filter(w => {
      const c = state.cards[w.id]
      if (!c) return false
      return c.nextDay <= dayOffset
    })
  },

  markSeen(id) {
    const c = getCard(id)
    if (c.seenCount === 0) {
      c.seenCount = 1
      if (c.box === 0) c.box = 1
      save()
    }
  },

  answerCorrect(id, currentDayOffset) {
    const c = getCard(id)
    c.seenCount++
    c.correct++
    c.box = Math.min(c.box + 1, 5)
    c.nextDay = currentDayOffset + BOX_INTERVAL[c.box]
    save()
  },

  answerWrong(id, currentDayOffset) {
    const c = getCard(id)
    c.seenCount++
    c.wrong++
    c.box = Math.max(c.box - 1, 1)
    c.nextDay = currentDayOffset + BOX_INTERVAL[c.box]
    save()
  },

  completeDay(day) {
    if (!state.completedDays.includes(day)) {
      state.completedDays.push(day)
    }
    if (!state.startDate) {
      state.startDate = new Date().toISOString().slice(0, 10)
    }
    save()
  },

  saveQuizScore(day, score) {
    state.quizScores[day] = score
    save()
  },

  setCurrentDay(day) {
    state.currentDay = day
    save()
  },

  // How many days since start (1-based)
  get elapsedDays() {
    if (!state.startDate) return 1
    const start = new Date(state.startDate)
    const now = new Date()
    return Math.max(1, Math.floor((now - start) / 86400000) + 1)
  },

  reset() {
    const fresh = initial()
    Object.assign(state, fresh)
    localStorage.removeItem(KEY)
  },
}
