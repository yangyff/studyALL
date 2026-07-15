<template>
  <div class="writing-quiz-page">
    <!-- 顶部导航 -->
    <div class="quiz-header">
      <button class="btn btn-secondary back-btn" @click="$router.push('/japanese/lessons')">
        ← 返回
      </button>
      <div class="quiz-info">
        <span class="quiz-title">{{ lesson?.title }} - ✍️ 书写测验</span>
        <div class="quiz-progress-bar">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: `${progressPct}%` }"></div>
          </div>
          <span class="quiz-count">{{ currentQ + 1 }}/{{ totalQ }}</span>
        </div>
      </div>
      <div class="quiz-score-display">
        <span class="score-icon">⭐</span>
        <span>{{ correctCount }}/{{ answeredCount }}</span>
      </div>
    </div>

    <!-- 测验进行中 -->
    <!-- 测验进行中 -->
    <div v-if="phase === 'quiz' && currentQuestion" class="quiz-body">
      <!-- 题目卡片 -->
      <div class="question-card card">
        <div class="question-type-badge">
          <span v-if="currentQuestion.type === 'write-hiragana'">✍️ 写出平假名</span>
          <span v-else-if="currentQuestion.type === 'write-katakana'">✍️ 写出片假名</span>
          <span v-else>✍️ 写出罗马音</span>
        </div>

        <!-- 题目内容 -->
        <div class="question-content">
          <!-- 写平假名：显示罗马音 + 发音按钮 -->
          <div v-if="currentQuestion.type === 'write-hiragana'" class="q-prompt">
            <div class="q-romaji-big">{{ currentQuestion.char.romaji }}</div>
            <div class="q-hint">{{ currentQuestion.char.meaning }}</div>
          </div>
          <!-- 写片假名：显示平假名 -->
          <div v-else-if="currentQuestion.type === 'write-katakana'" class="q-prompt">
            <div class="q-char-big hiragana-color">{{ currentQuestion.char.hiragana }}</div>
            <div class="q-hint">{{ currentQuestion.char.romaji }}</div>
          </div>
          <!-- 写罗马音：显示平假名 -->
          <div v-else class="q-prompt">
            <div class="q-char-big hiragana-color">{{ currentQuestion.char.hiragana }}</div>
          </div>
        </div>

        <p class="question-prompt">
          <span v-if="currentQuestion.type === 'write-hiragana'">请输入对应的平假名</span>
          <span v-else-if="currentQuestion.type === 'write-katakana'">请输入对应的片假名</span>
          <span v-else>请输入对应的罗马音（拼音）</span>
        </p>

        <!-- 发音按钮 -->
        <button class="listen-btn" @click="playSound">
          🔊 听发音
        </button>
      </div>

      <!-- 输入区域 -->
      <div class="input-section card" v-if="!answered">
        <div class="input-wrapper">
          <input
            ref="inputRef"
            v-model="userInput"
            class="answer-input"
            :placeholder="inputPlaceholder"
            @keydown.enter="submitAnswer"
            @input="onInput"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
          />
          <button
            class="clear-btn"
            v-if="userInput"
            @click="userInput = ''"
          >✕</button>
        </div>

        <!-- 假名虚拟键盘（仅写假名题型显示） -->
        <div v-if="currentQuestion.type !== 'write-romaji'" class="kana-keyboard">
          <div class="keyboard-rows">
            <div class="keyboard-row" v-for="row in keyboardRows" :key="row[0]">
              <button
                v-for="kana in row"
                :key="kana.hiragana"
                class="kana-key"
                :class="{ 'katakana-key': currentQuestion.type === 'write-katakana' }"
                @click="insertKana(kana)"
              >
                {{ currentQuestion.type === 'write-katakana' ? kana.katakana : kana.hiragana }}
              </button>
            </div>
          </div>
        </div>

        <button
          class="btn btn-primary submit-btn"
          :disabled="!userInput.trim()"
          @click="submitAnswer"
        >
          确认答案 →
        </button>
      </div>

      <!-- 答题反馈 -->
      <div v-if="answered" class="feedback-box" :class="isCorrect ? 'feedback-correct' : 'feedback-wrong'">
        <div class="feedback-icon">{{ isCorrect ? '🎉' : '😅' }}</div>
        <div class="feedback-content">
          <div class="feedback-main">
            <strong>{{ isCorrect ? '正确！写得很好！' : '答错了' }}</strong>
          </div>
          <div class="feedback-detail">
            <span class="your-answer" :class="isCorrect ? 'correct-text' : 'wrong-text'">
              你的答案：<strong>{{ userInput }}</strong>
            </span>
            <span v-if="!isCorrect" class="correct-answer">
              正确答案：<strong>{{ currentQuestion.answer }}</strong>
            </span>
          </div>
          <div class="char-info">
            <span class="ci-hiragana">{{ currentQuestion.char.hiragana }}</span>
            <span class="ci-sep">↔</span>
            <span class="ci-katakana">{{ currentQuestion.char.katakana }}</span>
            <span class="ci-sep">↔</span>
            <span class="ci-romaji">{{ currentQuestion.char.romaji }}</span>
          </div>
          <div class="mnemonic-tip" v-if="currentQuestion.char.mnemonic">
            💡 {{ currentQuestion.char.mnemonic }}
          </div>
        </div>
        <button class="btn btn-primary next-btn" @click="nextQuestion">
          {{ currentQ < totalQ - 1 ? '下一题 →' : '查看结果 →' }}
        </button>
      </div>
    </div>

    <!-- 结果页 -->
    <div v-if="phase === 'result'" class="result-phase">
      <div class="result-card card">
        <div class="result-icon">{{ resultEmoji }}</div>
        <h2 class="result-title">书写测验完成！</h2>
        <div class="result-score">
          <span class="score-big">{{ scorePercent }}%</span>
          <span class="score-detail">{{ correctCount }} / {{ totalQ }} 题正确</span>
        </div>

        <div class="result-grade" :class="gradeClass">
          {{ gradeText }}
        </div>

        <!-- 错题回顾 -->
        <div v-if="wrongAnswers.length > 0" class="wrong-review">
          <h3>📌 需要加强书写练习</h3>
          <div class="wrong-chars">
            <div
              v-for="item in wrongAnswers"
              :key="item.char.romaji + item.type"
              class="wrong-char-item"
              @click="speakChar(item.char)"
            >
              <span class="wc-hiragana">{{ item.char.hiragana }}</span>
              <span class="wc-katakana">{{ item.char.katakana }}</span>
              <span class="wc-romaji">{{ item.char.romaji }}</span>
              <span class="wc-your">你写：{{ item.yourAnswer }}</span>
              <span class="wc-speak">🔊</span>
            </div>
          </div>
        </div>

        <div class="result-actions">
          <button class="btn btn-secondary" @click="retryQuiz">
            🔄 重新练习
          </button>
          <button class="btn btn-secondary" @click="$router.push('/japanese/mistakes')">
            📒 查看错题本
          </button>
          <button class="btn btn-secondary" @click="$router.push(`/japanese/lesson/${lessonId}`)">
            📖 再学一遍
          </button>
          <button
            v-if="lessonId < 10"
            class="btn btn-primary"
            @click="$router.push(`/japanese/writing-quiz/${lessonId + 1}`)"
          >
            下一课书写 →
          </button>
          <button
            v-else
            class="btn btn-primary"
            @click="$router.push('/japanese/lessons')"
          >
            🏆 全部完成！
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { lessons } from '../data/hiragana.js'
import { speak } from '../utils/tts.js'
import { addMistake, markMistakeCorrect } from '../stores/progress.js'

const route = useRoute()
const router = useRouter()

const lessonId = parseInt(route.params.id)
const lesson = computed(() => lessons.find(l => l.id === lessonId))

const phase = ref('quiz')
const currentQ = ref(0)
const answered = ref(false)
const userInput = ref('')
const isCorrect = ref(false)
const correctCount = ref(0)
const answeredCount = ref(0)
const wrongAnswers = ref([])
const inputRef = ref(null)

// 虚拟键盘行（从 hiragana 数据中提取当前课的假名 + 常用假名）
const keyboardRows = computed(() => {
  if (!lesson.value) return []
  const chars = lesson.value.characters
  // 每行最多5个
  const rows = []
  for (let i = 0; i < chars.length; i += 5) {
    rows.push(chars.slice(i, i + 5))
  }
  return rows
})

// 输入框占位符
const inputPlaceholder = computed(() => {
  if (!currentQuestion.value) return ''
  if (currentQuestion.value.type === 'write-hiragana') return '输入平假名，如：あ'
  if (currentQuestion.value.type === 'write-katakana') return '输入片假名，如：ア'
  return '输入罗马音，如：a'
})

// 生成题目：每个假名生成3种题型（写平假名、写片假名、写罗马音）
function generateQuestions() {
  const chars = lesson.value.characters
  const questions = []

  chars.forEach((char) => {
    // 写平假名（看罗马音写假名）
    questions.push({
      type: 'write-hiragana',
      char,
      answer: char.hiragana,
    })
    // 写片假名（看平假名写片假名）
    questions.push({
      type: 'write-katakana',
      char,
      answer: char.katakana,
    })
    // 写罗马音（看平假名写罗马音）
    questions.push({
      type: 'write-romaji',
      char,
      answer: char.romaji,
    })
  })

  // 打乱顺序，但限制最多15题（每课5个假名 × 3种题型）
  return questions.sort(() => Math.random() - 0.5)
}

const questions = ref([])
const totalQ = computed(() => questions.value.length)
const currentQuestion = computed(() => questions.value[currentQ.value])

const progressPct = computed(() =>
  totalQ.value > 0 ? ((currentQ.value) / totalQ.value) * 100 : 0
)

function onInput() {
  // 自动提交（如果输入了正确答案）
}

function insertKana(kana) {
  if (currentQuestion.value.type === 'write-katakana') {
    userInput.value = kana.katakana
  } else {
    userInput.value = kana.hiragana
  }
  // 自动聚焦输入框
  nextTick(() => inputRef.value?.focus())
}

function submitAnswer() {
  if (!userInput.value.trim() || answered.value) return

  const input = userInput.value.trim()
  const answer = currentQuestion.value.answer

  // 罗马音不区分大小写
  if (currentQuestion.value.type === 'write-romaji') {
    isCorrect.value = input.toLowerCase() === answer.toLowerCase()
  } else {
    isCorrect.value = input === answer
  }

  answered.value = true
  answeredCount.value++

  if (isCorrect.value) {
    correctCount.value++
    // 答对时记录到错题本（增加正确次数）
    markMistakeCorrect(currentQuestion.value.char.romaji)
  } else {
    wrongAnswers.value.push({
      char: currentQuestion.value.char,
      type: currentQuestion.value.type,
      yourAnswer: input,
    })
    // 答错时保存到错题本
    addMistake(currentQuestion.value.char, currentQuestion.value.type, input)
  }

  // 播放发音
  speak(currentQuestion.value.char.hiragana)
}

function nextQuestion() {
  if (currentQ.value < totalQ.value - 1) {
    currentQ.value++
    answered.value = false
    userInput.value = ''
    isCorrect.value = false

    nextTick(() => {
      inputRef.value?.focus()
      // 听音题自动播放
    })
  } else {
    finishQuiz()
  }
}

function playSound() {
  speak(currentQuestion.value.char.hiragana)
}

function finishQuiz() {
  phase.value = 'result'
}

const scorePercent = computed(() =>
  totalQ.value > 0 ? Math.round((correctCount.value / totalQ.value) * 100) : 0
)

const resultEmoji = computed(() => {
  if (scorePercent.value >= 90) return '🏆'
  if (scorePercent.value >= 70) return '🎉'
  if (scorePercent.value >= 50) return '💪'
  return '📚'
})

const gradeText = computed(() => {
  if (scorePercent.value >= 90) return '优秀！书写能力完美！'
  if (scorePercent.value >= 70) return '良好！继续练习书写！'
  if (scorePercent.value >= 50) return '及格，需要多加练习'
  return '需要重新学习本课假名'
})

const gradeClass = computed(() => {
  if (scorePercent.value >= 90) return 'grade-excellent'
  if (scorePercent.value >= 70) return 'grade-good'
  if (scorePercent.value >= 50) return 'grade-ok'
  return 'grade-bad'
})

function speakChar(char) {
  speak(char.hiragana)
}

function retryQuiz() {
  questions.value = generateQuestions()
  currentQ.value = 0
  answered.value = false
  userInput.value = ''
  isCorrect.value = false
  correctCount.value = 0
  answeredCount.value = 0
  wrongAnswers.value = []
  phase.value = 'quiz'
  nextTick(() => inputRef.value?.focus())
}

onMounted(() => {
  if (!lesson.value) {
    router.push('/japanese/lessons')
    return
  }
  questions.value = generateQuestions()
  nextTick(() => inputRef.value?.focus())
})
</script>

<style scoped>
.writing-quiz-page {
  max-width: 700px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 顶部 */
.quiz-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  flex-shrink: 0;
  padding: 8px 16px;
  font-size: 14px;
}

.quiz-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quiz-title {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
}

.quiz-progress-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quiz-progress-bar .progress-bar {
  flex: 1;
}

.quiz-count {
  font-size: 13px;
  color: #9ca3af;
  white-space: nowrap;
}

.quiz-score-display {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 700;
  color: var(--primary);
  font-size: 16px;
}

/* 题目卡片 */
.question-card {
  text-align: center;
  padding: 36px 32px 24px;
}

.question-type-badge {
  display: inline-block;
  background: linear-gradient(135deg, #e0f2fe, #ddd6fe);
  color: #4338ca;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 24px;
}

.question-content {
  margin-bottom: 16px;
}

.q-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.q-romaji-big {
  font-size: 72px;
  font-weight: 800;
  color: #1f2937;
  letter-spacing: 6px;
  line-height: 1;
}

.q-char-big {
  font-size: 96px;
  font-weight: 700;
  line-height: 1;
  text-shadow: 0 4px 20px rgba(232, 93, 154, 0.3);
}

.hiragana-color {
  color: var(--primary);
}

.q-hint {
  font-size: 18px;
  color: #9ca3af;
  font-weight: 500;
}

.question-prompt {
  font-size: 16px;
  color: #6b7280;
  margin-bottom: 16px;
}

.listen-btn {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 3px 12px rgba(232, 93, 154, 0.35);
}

.listen-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 18px rgba(232, 93, 154, 0.5);
}

/* 输入区域 */
.input-section {
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.answer-input {
  width: 100%;
  padding: 18px 48px 18px 20px;
  font-size: 32px;
  font-weight: 700;
  border: 2px solid #e5e7eb;
  border-radius: 16px;
  outline: none;
  text-align: center;
  color: #1f2937;
  transition: border-color 0.2s, box-shadow 0.2s;
  background: #fafafa;
  letter-spacing: 4px;
}

.answer-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(232, 93, 154, 0.15);
  background: white;
}

.clear-btn {
  position: absolute;
  right: 14px;
  background: #e5e7eb;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  font-size: 13px;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.clear-btn:hover {
  background: #d1d5db;
}

/* 虚拟键盘 */
.kana-keyboard {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.keyboard-hint {
  font-size: 13px;
  color: #9ca3af;
  text-align: center;
}

.keyboard-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.keyboard-row {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.kana-key {
  width: 56px;
  height: 56px;
  font-size: 24px;
  font-weight: 700;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  color: var(--primary);
  transition: all 0.15s;
  box-shadow: 0 2px 6px rgba(0,0,0,0.06);
}

.kana-key:hover {
  background: #fdf2f8;
  border-color: var(--primary-light);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(232, 93, 154, 0.2);
}

.kana-key:active {
  transform: translateY(0);
}

.katakana-key {
  color: var(--secondary);
}

.katakana-key:hover {
  background: #f0f9ff;
  border-color: var(--secondary);
}

.submit-btn {
  width: 100%;
  padding: 16px;
  font-size: 18px;
  font-weight: 700;
  border-radius: 14px;
}

.submit-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* 反馈 */
.feedback-box {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px;
  border-radius: 16px;
  flex-wrap: wrap;
}

.feedback-correct {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  border: 2px solid #10b981;
}

.feedback-wrong {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  border: 2px solid #ef4444;
}

.feedback-icon {
  font-size: 36px;
  flex-shrink: 0;
}

.feedback-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.feedback-main strong {
  font-size: 18px;
  color: #1f2937;
}

.feedback-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
}

.correct-text { color: #065f46; }
.wrong-text { color: #991b1b; }

.correct-answer {
  color: #065f46;
  font-size: 15px;
}

.char-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7280;
  margin-top: 4px;
}

.ci-hiragana {
  font-size: 22px;
  font-weight: 700;
  color: var(--primary);
}

.ci-katakana {
  font-size: 18px;
  font-weight: 600;
  color: var(--secondary);
}

.ci-romaji {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.ci-sep {
  color: #d1d5db;
}

.mnemonic-tip {
  font-size: 13px;
  color: #6b7280;
  background: rgba(255,255,255,0.6);
  padding: 8px 12px;
  border-radius: 8px;
  font-style: italic;
}

.next-btn {
  flex-shrink: 0;
  align-self: center;
}

/* 结果页 */
.result-phase {
  display: flex;
  justify-content: center;
}

.result-card {
  max-width: 580px;
  width: 100%;
  text-align: center;
  padding: 40px;
}

.result-icon {
  font-size: 72px;
  margin-bottom: 16px;
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

.result-title {
  font-size: 26px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 20px;
}

.result-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.score-big {
  font-size: 64px;
  font-weight: 800;
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
}

.score-detail {
  font-size: 16px;
  color: #6b7280;
}

.result-grade {
  display: inline-block;
  padding: 8px 24px;
  border-radius: 20px;
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 24px;
}

.grade-excellent { background: #d1fae5; color: #065f46; }
.grade-good { background: #dbeafe; color: #1e40af; }
.grade-ok { background: #fef3c7; color: #92400e; }
.grade-bad { background: #fee2e2; color: #991b1b; }

/* 错题回顾 */
.wrong-review {
  text-align: left;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
}

.wrong-review h3 {
  font-size: 15px;
  font-weight: 700;
  color: #92400e;
  margin-bottom: 12px;
}

.wrong-chars {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.wrong-char-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 14px;
  background: white;
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.2s;
  border: 1px solid #fed7aa;
  min-width: 70px;
}

.wrong-char-item:hover {
  transform: scale(1.05);
}

.wc-hiragana { font-size: 24px; font-weight: 700; color: var(--primary); }
.wc-katakana { font-size: 13px; color: var(--secondary); font-weight: 600; }
.wc-romaji { font-size: 11px; color: #9ca3af; }
.wc-your { font-size: 11px; color: #ef4444; font-weight: 600; }
.wc-speak { font-size: 14px; }

.result-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .q-romaji-big { font-size: 52px; }
  .q-char-big { font-size: 72px; }
  .answer-input { font-size: 24px; padding: 14px 40px 14px 16px; }
  .kana-key { width: 48px; height: 48px; font-size: 20px; }
  .result-actions { flex-direction: column; align-items: center; }
}
</style>
