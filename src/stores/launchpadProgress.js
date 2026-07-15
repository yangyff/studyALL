import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { scheduleSave } from '../utils/api.js'

const STORAGE_KEY = 'launchpadx_progress'

function loadSaved() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch (e) {}
  return {
    chapterProgress: { 1: 'not-started', 2: 'not-started', 3: 'not-started', 4: 'not-started' },
    quizScores: { 1: null, 2: null, 3: null, 4: null, 0: null },
    userName: '',
    completedAt: null,
  }
}

export const useLaunchpadStore = defineStore('launchpad', () => {
  const saved = loadSaved()

  const chapterProgress = ref(saved.chapterProgress)
  const quizScores = ref(saved.quizScores)
  const userName = ref(saved.userName)
  const completedAt = ref(saved.completedAt)

  // 持久化
  watch(
    () => ({
      chapterProgress: chapterProgress.value,
      quizScores: quizScores.value,
      userName: userName.value,
      completedAt: completedAt.value,
    }),
    (val) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
      scheduleSave('launchpad', val)
    },
    { deep: true }
  )

  // 计算总进度百分比
  const totalProgress = computed(() => {
    const statuses = Object.values(chapterProgress.value)
    const completed = statuses.filter(s => s === 'completed').length
    return Math.round((completed / 4) * 100)
  })

  // 已完成章节数
  const completedChapters = computed(() =>
    Object.values(chapterProgress.value).filter(s => s === 'completed').length
  )

  // 是否全部完成
  const isAllCompleted = computed(() =>
    Object.values(chapterProgress.value).every(s => s === 'completed')
  )

  // 获取章节状态
  function getChapterStatus(id) {
    return chapterProgress.value[id] || 'not-started'
  }

  // 开始章节
  function startChapter(id) {
    if (chapterProgress.value[id] === 'not-started') {
      chapterProgress.value[id] = 'in-progress'
    }
  }

  // 完成章节
  function completeChapter(id) {
    chapterProgress.value[id] = 'completed'
  }

  // 保存测试分数
  function saveQuizScore(chapterId, score) {
    const prev = quizScores.value[chapterId]
    if (prev === null || score > prev) {
      quizScores.value[chapterId] = score
    }
    // 如果章节测试通过（>=60分），标记章节完成
    if (chapterId !== 0 && score >= 60) {
      completeChapter(chapterId)
    }
    // 如果总测试通过，记录完成时间
    if (chapterId === 0 && score >= 60 && !completedAt.value) {
      completedAt.value = new Date().toISOString()
    }
  }

  // 获取测试分数
  function getQuizScore(chapterId) {
    return quizScores.value[chapterId]
  }

  // 重置进度
  function resetProgress() {
    chapterProgress.value = { 1: 'not-started', 2: 'not-started', 3: 'not-started', 4: 'not-started' }
    quizScores.value = { 1: null, 2: null, 3: null, 4: null, 0: null }
    userName.value = ''
    completedAt.value = null
  }

  return {
    chapterProgress,
    quizScores,
    userName,
    completedAt,
    totalProgress,
    completedChapters,
    isAllCompleted,
    getChapterStatus,
    startChapter,
    completeChapter,
    saveQuizScore,
    getQuizScore,
    resetProgress,
  }
})
