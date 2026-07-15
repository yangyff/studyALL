import { reactive, computed } from 'vue'
import { scheduleSave } from '../utils/api.js'

const STORAGE_KEY = 'drums_progress_v1'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

// 用服务器数据覆盖本地状态（bootstrap 时调用）
export function hydrateDrumsProgress(data) {
  Object.assign(state, data)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function createInitialState() {
  return {
    completedLessons: [],   // 已完成课程ID数组
    quizScores: {},         // { [rhythmId]: score(0-100) }
    practiceCount: {},      // { [rhythmId]: 练习次数 }
  }
}

const saved = loadFromStorage()
const state = reactive(saved || createInitialState())

function save() {
  const data = {
    completedLessons: state.completedLessons,
    quizScores: state.quizScores,
    practiceCount: state.practiceCount,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  scheduleSave('drums', data)
}

export const drumsProgress = {
  // 状态
  get completedLessons() { return state.completedLessons },
  get quizScores() { return state.quizScores },
  get practiceCount() { return state.practiceCount },

  // 计算属性
  get totalLessons() { return 16 },
  get completedCount() { return state.completedLessons.length },
  get progressPercent() {
    return Math.round((state.completedLessons.length / 16) * 100)
  },

  isCompleted(id) {
    return state.completedLessons.includes(Number(id))
  },

  isUnlocked(id) {
    const n = Number(id)
    if (n === 1) return true
    return state.completedLessons.includes(n - 1)
  },

  getQuizScore(id) {
    return state.quizScores[Number(id)] ?? null
  },

  getPracticeCount(id) {
    return state.practiceCount[Number(id)] ?? 0
  },

  markCompleted(id) {
    const n = Number(id)
    if (!state.completedLessons.includes(n)) {
      state.completedLessons.push(n)
      save()
    }
  },

  saveQuizScore(id, score) {
    state.quizScores[Number(id)] = score
    save()
  },

  incrementPractice(id) {
    const n = Number(id)
    state.practiceCount[n] = (state.practiceCount[n] || 0) + 1
    save()
  },

  resetProgress() {
    const fresh = createInitialState()
    state.completedLessons = fresh.completedLessons
    state.quizScores = fresh.quizScores
    state.practiceCount = fresh.practiceCount
    save()
  },
}
