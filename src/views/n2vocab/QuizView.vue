<template>
  <div class="quiz-view">
    <!-- 头部 -->
    <div class="quiz-header">
      <button class="back-btn" @click="$router.push('/japanese/n2vocab')">← 返回</button>
      <h1 class="quiz-title">Day {{ dayNum }} 测验</h1>
      <span class="q-count">{{ currentIdx + 1 }} / {{ questions.length }}</span>
    </div>

    <!-- 进度 -->
    <div class="prog-bar">
      <div class="prog-fill" :style="{ width: progPct + '%' }"></div>
    </div>

    <!-- 结果 -->
    <div v-if="finished" class="result-card">
      <div class="r-emoji">{{ scoreEmoji }}</div>
      <div class="r-score">{{ finalScore }}<span class="r-unit">分</span></div>
      <div class="r-detail">答对 {{ correctCount }} / {{ questions.length }} 题</div>
      <div class="r-msg">{{ resultMsg }}</div>
      <div class="r-actions">
        <button class="r-btn retry" @click="restart">重新测验</button>
        <button class="r-btn review" @click="goStudy">再过闪卡</button>
        <button class="r-btn home" @click="$router.push('/japanese/n2vocab')">返回首页</button>
      </div>

      <!-- 错题回顾 -->
      <div class="wrong-list" v-if="wrongItems.length > 0">
        <h3 class="wl-title">错题回顾</h3>
        <div class="wi" v-for="item in wrongItems" :key="item.word.id">
          <div class="wi-word">{{ item.word.word }}</div>
          <div class="wi-reading" v-if="item.word.reading !== item.word.word">{{ item.word.reading }}</div>
          <div class="wi-pos">{{ item.word.pos }}</div>
          <div class="wi-meaning">{{ item.word.meaning }}</div>
          <button class="wi-speak" @click="speak(item.word.reading)">🔊</button>
        </div>
      </div>
    </div>

    <!-- 题目 -->
    <div v-else-if="current" class="question-card">
      <div class="q-num">第 {{ currentIdx + 1 }} 题</div>
      <div class="q-word">{{ current.word }}</div>
      <div class="q-reading" v-if="current.word.reading !== current.word.word">
        {{ current.word.reading }}
      </div>
      <div class="q-pos">{{ current.word.pos }}</div>
      <button class="q-speak" @click="speak(current.word.reading)">🔊 发音</button>
      <div class="q-prompt">选出正确的含义：</div>

      <div class="options">
        <button
          v-for="(opt, i) in current.options"
          :key="i"
          class="opt-btn"
          :class="getOptClass(i)"
          :disabled="answered"
          @click="selectAnswer(i)"
        >
          <span class="opt-letter">{{ letters[i] }}</span>
          <span class="opt-text">{{ opt }}</span>
          <span class="opt-mark" v-if="answered">
            <span v-if="i === current.answer">✓</span>
            <span v-else-if="i === selectedIdx && i !== current.answer">✗</span>
          </span>
        </button>
      </div>

      <div class="explanation" v-if="answered">
        <span v-if="isCorrect" class="exp-correct">✅ 正确！</span>
        <span v-else class="exp-wrong">❌ 正确答案：{{ current.options[current.answer] }}</span>
      </div>

      <button v-if="answered" class="next-btn" @click="next">
        {{ currentIdx + 1 < questions.length ? '下一题 →' : '查看结果' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { n2Store as store } from '../../stores/n2Progress.js'
import { dayPlan, n2words } from '../../data/n2words.js'
import { speak as ttsSpeak } from '../../utils/tts.js'

const route = useRoute()
const router = useRouter()
const dayNum = Number(route.params.day)
const letters = ['A', 'B', 'C', 'D']

const plan = dayPlan.find(p => p.day === dayNum)
const dayWords = plan ? plan.words : []

function buildQuestions() {
  return dayWords.map(w => {
    const distractors = n2words
      .filter(x => x.id !== w.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(x => x.meaning)
    const options = [w.meaning, ...distractors].sort(() => Math.random() - 0.5)
    return {
      word: w,
      options,
      answer: options.indexOf(w.meaning),
    }
  }).sort(() => Math.random() - 0.5).slice(0, 20)
}

const questions = ref(buildQuestions())
const currentIdx = ref(0)
const selectedIdx = ref(null)
const answered = ref(false)
const correctCount = ref(0)
const wrongItems = ref([])
const finished = ref(false)

const current = computed(() => questions.value[currentIdx.value] ?? null)
const progPct = computed(() => Math.round((currentIdx.value / questions.value.length) * 100))
const isCorrect = computed(() => selectedIdx.value === current.value?.answer)

const finalScore = computed(() => {
  if (!finished.value) return 0
  return Math.round((correctCount.value / questions.value.length) * 100)
})

const scoreEmoji = computed(() => {
  const s = finalScore.value
  if (s >= 90) return '🏆'
  if (s >= 70) return '🎉'
  if (s >= 50) return '💪'
  return '📚'
})

const resultMsg = computed(() => {
  const s = finalScore.value
  if (s >= 90) return '完美！N2词汇已深入掌握！'
  if (s >= 70) return '不错！继续保持，词汇量稳步提升！'
  if (s >= 50) return '加油！建议再过一遍今日闪卡。'
  return '别灰心！闪卡学习后词汇会越来越熟。'
})

function getOptClass(i) {
  if (!answered.value) return ''
  if (i === current.value.answer) return 'correct'
  if (i === selectedIdx.value) return 'wrong'
  return 'dim'
}

function selectAnswer(i) {
  if (answered.value) return
  selectedIdx.value = i
  answered.value = true
  if (i === current.value.answer) {
    correctCount.value++
    store.answerCorrect(current.value.word.id, store.elapsedDays)
  } else {
    wrongItems.value.push(current.value)
    store.answerWrong(current.value.word.id, store.elapsedDays)
  }
}

function next() {
  if (currentIdx.value + 1 >= questions.value.length) {
    store.saveQuizScore(dayNum, finalScore.value)
    finished.value = true
  } else {
    currentIdx.value++
    selectedIdx.value = null
    answered.value = false
  }
}

function restart() {
  questions.value = buildQuestions()
  currentIdx.value = 0
  selectedIdx.value = null
  answered.value = false
  correctCount.value = 0
  wrongItems.value = []
  finished.value = false
}

function goStudy() {
  router.push(`/japanese/n2vocab/study/${dayNum}`)
}

function speak(text) {
  ttsSpeak(text)
}
</script>

<style scoped>
.quiz-view {
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quiz-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #7c3aed;
  font-weight: 600;
}

.quiz-title {
  flex: 1;
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.q-count {
  font-size: 14px;
  color: #9ca3af;
  font-weight: 600;
}

.prog-bar {
  height: 6px;
  background: #f3e8ff;
  border-radius: 3px;
  overflow: hidden;
}

.prog-fill {
  height: 100%;
  background: linear-gradient(90deg, #e85d9a, #7c3aed);
  border-radius: 3px;
  transition: width 0.4s ease;
}

/* 题目 */
.question-card {
  background: white;
  border-radius: 24px;
  padding: 36px;
  box-shadow: 0 4px 24px rgba(124,58,237,0.1);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.q-num {
  font-size: 12px;
  color: #9ca3af;
  font-weight: 600;
}

.q-word {
  font-size: 44px;
  font-weight: 800;
  color: #1f2937;
  text-align: center;
}

.q-reading {
  text-align: center;
  font-size: 18px;
  color: #7c3aed;
}

.q-pos {
  text-align: center;
  font-size: 12px;
  color: #9ca3af;
  background: #f3f4f6;
  padding: 3px 10px;
  border-radius: 20px;
  align-self: center;
}

.q-speak {
  align-self: center;
  background: rgba(124,58,237,0.08);
  border: none;
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 13px;
  color: #7c3aed;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.15s;
}
.q-speak:hover { background: rgba(124,58,237,0.16); }

.q-prompt {
  font-size: 14px;
  color: #374151;
  font-weight: 600;
  margin-top: 4px;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.opt-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 12px;
  border: 2px solid #f3e8ff;
  background: white;
  cursor: pointer;
  font-size: 14px;
  text-align: left;
  transition: all 0.15s;
  position: relative;
}

.opt-btn:not(:disabled):hover {
  border-color: #c084fc;
  background: #faf5ff;
  transform: translateX(4px);
}

.opt-btn.correct {
  border-color: #34d399;
  background: #f0fdf4;
  color: #065f46;
}

.opt-btn.wrong {
  border-color: #f87171;
  background: #fef2f2;
  color: #991b1b;
}

.opt-btn.dim {
  opacity: 0.45;
}

.opt-letter {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #ede9fe;
  color: #7c3aed;
  font-weight: 800;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.opt-btn.correct .opt-letter { background: #d1fae5; color: #065f46; }
.opt-btn.wrong .opt-letter { background: #fee2e2; color: #991b1b; }

.opt-text { flex: 1; line-height: 1.4; }

.opt-mark {
  font-size: 16px;
  font-weight: 800;
  margin-left: auto;
}

.explanation {
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  background: #f9fafb;
}

.exp-correct { color: #059669; }
.exp-wrong { color: #b91c1c; }

.next-btn {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 14px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 4px;
}

.next-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 14px rgba(124,58,237,0.4);
}

/* 结果 */
.result-card {
  background: white;
  border-radius: 24px;
  padding: 48px 36px;
  box-shadow: 0 4px 24px rgba(124,58,237,0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.r-emoji { font-size: 64px; }

.r-score {
  font-size: 64px;
  font-weight: 900;
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
}

.r-unit {
  font-size: 24px;
}

.r-detail {
  font-size: 15px;
  color: #6b7280;
}

.r-msg {
  font-size: 15px;
  color: #374151;
  text-align: center;
  max-width: 320px;
  line-height: 1.6;
}

.r-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.r-btn {
  padding: 12px 20px;
  border-radius: 12px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.r-btn.retry { background: #ede9fe; color: #7c3aed; }
.r-btn.retry:hover { background: #7c3aed; color: white; }
.r-btn.review { background: #fef3c7; color: #92400e; }
.r-btn.review:hover { background: #f59e0b; color: white; }
.r-btn.home { background: #f3f4f6; color: #374151; }
.r-btn.home:hover { background: #e5e7eb; }

/* 错题回顾 */
.wrong-list {
  width: 100%;
  border-top: 1px solid #f3e8ff;
  padding-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wl-title {
  font-size: 15px;
  font-weight: 700;
  color: #374151;
  margin-bottom: 4px;
}

.wi {
  background: #faf5ff;
  border-radius: 12px;
  padding: 14px 16px;
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 4px 12px;
  align-items: start;
}

.wi-word {
  font-size: 20px;
  font-weight: 800;
  color: #1f2937;
  grid-column: 1;
  grid-row: 1;
}

.wi-reading {
  font-size: 12px;
  color: #7c3aed;
  grid-column: 1;
  grid-row: 2;
}

.wi-pos {
  font-size: 11px;
  color: #9ca3af;
  background: white;
  padding: 2px 8px;
  border-radius: 10px;
  align-self: center;
  grid-column: 2;
  grid-row: 1;
}

.wi-meaning {
  font-size: 14px;
  color: #374151;
  grid-column: 2;
  grid-row: 2;
  line-height: 1.4;
}

.wi-speak {
  grid-column: 3;
  grid-row: 1 / 3;
  background: rgba(124,58,237,0.08);
  border: none;
  border-radius: 8px;
  width: 32px;
  height: 32px;
  cursor: pointer;
  font-size: 14px;
  align-self: center;
}
</style>
