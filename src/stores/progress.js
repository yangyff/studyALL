import { reactive, watch } from 'vue'
import { scheduleSave } from '../utils/api.js'

const STORAGE_KEY = 'jp_study_progress'

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch (e) {}
  return {
    completedLessons: [],   // 已完成课程 id 列表
    quizScores: {},         // { lessonId: score }
    studyDates: [],         // 学习日期记录
    totalStudyTime: 0,      // 总学习时长（秒）
    streak: 0,              // 连续学习天数
    lastStudyDate: null,
    // 错题本：{ romaji: { char, wrongCount, correctCount, lastWrongDate, lastCorrectDate, quizTypes: [] } }
    mistakes: {},
  }
}

export const progress = reactive(loadProgress())

// 用服务器数据覆盖本地状态（bootstrap 时调用）
export function hydrateProgress(data) {
  Object.assign(progress, data)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

// 自动持久化（localStorage + API）
watch(
  () => JSON.stringify(progress),
  (val) => {
    localStorage.setItem(STORAGE_KEY, val)
    scheduleSave('jp', JSON.parse(val))
  }
)

export function completeLesson(lessonId) {
  if (!progress.completedLessons.includes(lessonId)) {
    progress.completedLessons.push(lessonId)
  }
  updateStudyDate()
}

export function saveQuizScore(lessonId, score) {
  progress.quizScores[lessonId] = Math.max(progress.quizScores[lessonId] || 0, score)
}

export function updateStudyDate() {
  const today = new Date().toISOString().split('T')[0]
  if (!progress.studyDates.includes(today)) {
    progress.studyDates.push(today)
  }
  // 更新连续天数
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  if (progress.lastStudyDate === yesterday) {
    progress.streak += 1
  } else if (progress.lastStudyDate !== today) {
    progress.streak = 1
  }
  progress.lastStudyDate = today
}

export function isLessonCompleted(lessonId) {
  return progress.completedLessons.includes(lessonId)
}

export function getLessonScore(lessonId) {
  return progress.quizScores[lessonId] || 0
}

export function resetProgress() {
  progress.completedLessons = []
  progress.quizScores = {}
  progress.studyDates = []
  progress.totalStudyTime = 0
  progress.streak = 0
  progress.lastStudyDate = null
  progress.mistakes = {}
}

// ===== 错题本相关 =====

/**
 * 记录一次答错
 * @param {Object} char - 假名对象 { hiragana, katakana, romaji, meaning, mnemonic }
 * @param {string} quizType - 题型 'write-hiragana' | 'write-katakana' | 'write-romaji'
 * @param {string} yourAnswer - 用户的错误答案
 */
export function addMistake(char, quizType, yourAnswer) {
  if (!progress.mistakes) progress.mistakes = {}
  const key = char.romaji
  const today = new Date().toISOString().split('T')[0]
  if (!progress.mistakes[key]) {
    progress.mistakes[key] = {
      char,
      wrongCount: 0,
      correctCount: 0,
      lastWrongDate: null,
      lastCorrectDate: null,
      quizTypes: [],
      recentWrongAnswers: [],
    }
  }
  const entry = progress.mistakes[key]
  entry.char = char  // 更新最新 char 数据
  entry.wrongCount += 1
  entry.lastWrongDate = today
  // 记录题型
  if (!entry.quizTypes.includes(quizType)) {
    entry.quizTypes.push(quizType)
  }
  // 记录最近错误答案（最多保留5条）
  entry.recentWrongAnswers.unshift({ answer: yourAnswer, type: quizType, date: today })
  if (entry.recentWrongAnswers.length > 5) {
    entry.recentWrongAnswers = entry.recentWrongAnswers.slice(0, 5)
  }
}

/**
 * 记录一次答对（用于从错题本中"掌握"）
 * @param {string} romaji - 假名罗马音 key
 */
export function markMistakeCorrect(romaji) {
  if (!progress.mistakes || !progress.mistakes[romaji]) return
  const today = new Date().toISOString().split('T')[0]
  progress.mistakes[romaji].correctCount += 1
  progress.mistakes[romaji].lastCorrectDate = today
}

/**
 * 从错题本中删除某个假名
 * @param {string} romaji
 */
export function removeMistake(romaji) {
  if (progress.mistakes) {
    delete progress.mistakes[romaji]
  }
}

/**
 * 获取所有错题列表（按错误次数降序）
 */
export function getMistakeList() {
  if (!progress.mistakes) return []
  return Object.values(progress.mistakes)
    .sort((a, b) => b.wrongCount - a.wrongCount)
}

/**
 * 获取错题总数
 */
export function getMistakeCount() {
  if (!progress.mistakes) return 0
  return Object.keys(progress.mistakes).length
}
