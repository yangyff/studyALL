<template>
  <div class="quiz-page">
    <!-- 顶部 -->
    <div class="quiz-header">
      <button class="btn btn-secondary back-btn" @click="$router.push('/japanese/lessons')">
        ← 返回
      </button>
      <div class="quiz-info">
        <span class="quiz-title">{{ lesson?.title }} - 测验</span>
        <div class="quiz-progress-bar">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: `${(currentQ / totalQ) * 100}%` }"></div>
          </div>
          <span class="quiz-count">{{ currentQ }}/{{ totalQ }}</span>
        </div>
      </div>
      <div class="quiz-score-display">
        <span class="score-icon">⭐</span>
        <span>{{ correctCount }}/{{ currentQ }}</span>
      </div>
    </div>

    <!-- 测验进行中 -->
    <div v-if="phase === 'quiz'" class="quiz-body">
      <!-- 题目 -->
      <div class="question-card card">
        <div class="question-type-badge">
          <span v-if="currentQuestion.type === 'hiragana2romaji'">平假名 → 罗马音</span>
          <span v-else-if="currentQuestion.type === 'romaji2hiragana'">罗马音 → 平假名</span>
          <span v-else-if="currentQuestion.type === 'katakana2romaji'">片假名 → 罗马音</span>
          <span v-else>听音选字</span>
        </div>

        <!-- 题目内容 -->
        <div class="question-content">
          <div v-if="currentQuestion.type === 'hiragana2romaji'" class="q-char">
            {{ currentQuestion.char.hiragana }}
          </div>
          <div v-else-if="currentQuestion.type === 'katakana2romaji'" class="q-char katakana">
            {{ currentQuestion.char.katakana }}
          </div>
          <div v-else-if="currentQuestion.type === 'romaji2hiragana'" class="q-romaji">
            {{ currentQuestion.char.romaji }}
          </div>
          <div v-else class="q-listen">
            <button class="listen-btn" @click="playQuestion">
              🔊 点击听发音
            </button>
          </div>
        </div>

        <p class="question-prompt">
          <span v-if="currentQuestion.type === 'hiragana2romaji'">这个平假名的罗马音是？</span>
          <span v-else-if="currentQuestion.type === 'katakana2romaji'">这个片假名的罗马音是？</span>
          <span v-else-if="currentQuestion.type === 'romaji2hiragana'">这个罗马音对应的平假名是？</span>
          <span v-else>这个发音对应的假名是？</span>
        </p>
      </div>

      <!-- 选项 -->
      <div class="options-grid">
        <button
          v-for="option in currentQuestion.options"
          :key="option"
          class="option-btn"
          :class="{
            correct: answered && option === currentQuestion.answer,
            wrong: answered && option === selectedAnswer && option !== currentQuestion.answer,
            selected: option === selectedAnswer
          }"
          :disabled="answered"
          @click="selectAnswer(option)"
        >
          <span class="option-text">{{ option }}</span>
          <span v-if="answered && option === currentQuestion.answer" class="option-icon">✓</span>
          <span v-else-if="answered && option === selectedAnswer && option !== currentQuestion.answer" class="option-icon">✗</span>
        </button>
      </div>

      <!-- 答题反馈 -->
      <div v-if="answered" class="feedback-box" :class="isCorrect ? 'feedback-correct' : 'feedback-wrong'">
        <div class="feedback-icon">{{ isCorrect ? '🎉' : '😅' }}</div>
        <div class="feedback-text">
          <strong>{{ isCorrect ? '正确！' : '答错了' }}</strong>
          <span>正确答案：<strong>{{ currentQuestion.answer }}</strong></span>
          <span>{{ currentQuestion.char.hiragana }} ({{ currentQuestion.char.katakana }}) = {{ currentQuestion.char.romaji }}</span>
        </div>
        <button class="btn btn-primary next-btn" @click="nextQuestion">
          {{ currentQ < totalQ ? '下一题 →' : '查看结果 →' }}
        </button>
      </div>
    </div>

    <!-- 结果页 -->
    <div v-if="phase === 'result'" class="result-phase">
      <div class="result-card card">
        <div class="result-icon">{{ resultEmoji }}</div>
        <h2 class="result-title">测验完成！</h2>
        <div class="result-score">
          <span class="score-big">{{ scorePercent }}%</span>
          <span class="score-detail">{{ correctCount }} / {{ totalQ }} 题正确</span>
        </div>

        <!-- 评级 -->
        <div class="result-grade" :class="gradeClass">
          {{ gradeText }}
        </div>

        <!-- 错题回顾 -->
        <div v-if="wrongAnswers.length > 0" class="wrong-review">
          <h3>📌 需要复习的假名</h3>
          <div class="wrong-chars">
            <div
              v-for="item in wrongAnswers"
              :key="item.char.romaji"
              class="wrong-char-item"
              @click="speakChar(item.char)"
            >
              <span class="wc-hiragana">{{ item.char.hiragana }}</span>
              <span class="wc-katakana">{{ item.char.katakana }}</span>
              <span class="wc-romaji">{{ item.char.romaji }}</span>
              <span class="wc-speak">🔊</span>
            </div>
          </div>
        </div>

        <div class="result-actions">
          <button class="btn btn-secondary" @click="retryQuiz">
            🔄 重新测验
          </button>
          <button class="btn btn-secondary" @click="$router.push(`/japanese/lesson/${lessonId}`)">
            📖 再学一遍
          </button>
          <button
            v-if="lessonId < 10"
            class="btn btn-primary"
            @click="$router.push(`/japanese/lesson/${lessonId + 1}`)"
          >
            下一课 →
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
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { lessons } from '../data/hiragana.js'
import { saveQuizScore } from '../stores/progress.js'
import { speak } from '../utils/tts.js'

const route = useRoute()
const router = useRouter()

const lessonId = parseInt(route.params.id)
const lesson = computed(() => lessons.find(l => l.id === lessonId))

const phase = ref('quiz')
const currentQ = ref(0)
const answered = ref(false)
const selectedAnswer = ref(null)
const isCorrect = ref(false)
const correctCount = ref(0)
const wrongAnswers = ref([])

// 生成题目
function generateQuestions() {
  const chars = lesson.value.characters
  const allChars = lessons.flatMap(l => l.characters)
  const questions = []

  chars.forEach((char, idx) => {
    // 题型轮换
    const types = ['hiragana2romaji', 'romaji2hiragana', 'katakana2romaji', 'listen']
    const type = types[idx % types.length]

    // 生成干扰选项（从所有假名中随机选3个）
    const distractors = allChars
      .filter(c => c.romaji !== char.romaji)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)

    let answer, options
    if (type === 'hiragana2romaji' || type === 'katakana2romaji') {
      answer = char.romaji
      options = [char.romaji, ...distractors.map(d => d.romaji)]
    } else if (type === 'romaji2hiragana') {
      answer = char.hiragana
      options = [char.hiragana, ...distractors.map(d => d.hiragana)]
    } else {
      // listen -> 选平假名
      answer = char.hiragana
      options = [char.hiragana, ...distractors.map(d => d.hiragana)]
    }

    // 打乱选项
    options = options.sort(() => Math.random() - 0.5)

    questions.push({ type, char, answer, options })
  })

  return questions.sort(() => Math.random() - 0.5)
}

const questions = ref([])
const totalQ = computed(() => questions.value.length)
const currentQuestion = computed(() => questions.value[currentQ.value])

function selectAnswer(option) {
  if (answered.value) return
  selectedAnswer.value = option
  answered.value = true
  isCorrect.value = option === currentQuestion.value.answer

  if (isCorrect.value) {
    correctCount.value++
  } else {
    wrongAnswers.value.push({ char: currentQuestion.value.char })
  }

  // 播放正确答案发音
  speak(currentQuestion.value.char.hiragana)
}

function nextQuestion() {
  if (currentQ.value < totalQ.value - 1) {
    currentQ.value++
    answered.value = false
    selectedAnswer.value = null
    isCorrect.value = false

    // 如果是听音题，自动播放
    if (currentQuestion.value?.type === 'listen') {
      setTimeout(() => speak(currentQuestion.value.char.hiragana), 300)
    }
  } else {
    finishQuiz()
  }
}

function playQuestion() {
  speak(currentQuestion.value.char.hiragana)
}

function finishQuiz() {
  const score = Math.round((correctCount.value / totalQ.value) * 100)
  saveQuizScore(lessonId, score)
  phase.value = 'result'
}

const scorePercent = computed(() =>
  Math.round((correctCount.value / totalQ.value) * 100)
)

const resultEmoji = computed(() => {
  if (scorePercent.value >= 90) return '🏆'
  if (scorePercent.value >= 70) return '🎉'
  if (scorePercent.value >= 50) return '💪'
  return '📚'
})

const gradeText = computed(() => {
  if (scorePercent.value >= 90) return '优秀！完美掌握！'
  if (scorePercent.value >= 70) return '良好！继续加油！'
  if (scorePercent.value >= 50) return '及格，需要多练习'
  return '需要重新学习本课'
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
  selectedAnswer.value = null
  isCorrect.value = false
  correctCount.value = 0
  wrongAnswers.value = []
  phase.value = 'quiz'
}

onMounted(() => {
  questions.value = generateQuestions()
  // 如果第一题是听音题，自动播放
  if (currentQuestion.value?.type === 'listen') {
    setTimeout(() => speak(currentQuestion.value.char.hiragana), 500)
  }
})
</script>

<style scoped>
.quiz-page {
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
  padding: 40px 32px;
}

.question-type-badge {
  display: inline-block;
  background: linear-gradient(135deg, #fce7f3, #ede9fe);
  color: #7c3aed;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 24px;
}

.question-content {
  margin-bottom: 16px;
}

.q-char {
  font-size: 96px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
  text-shadow: 0 4px 20px rgba(232, 93, 154, 0.3);
}

.q-char.katakana {
  color: var(--secondary);
}

.q-romaji {
  font-size: 48px;
  font-weight: 700;
  color: #1f2937;
  letter-spacing: 4px;
}

.q-listen {
  display: flex;
  justify-content: center;
}

.listen-btn {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  border: none;
  padding: 20px 40px;
  border-radius: 16px;
  font-size: 20px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 20px rgba(232, 93, 154, 0.4);
}

.listen-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 25px rgba(232, 93, 154, 0.5);
}

.question-prompt {
  font-size: 16px;
  color: #6b7280;
}

/* 选项 */
.options-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.option-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 16px;
  cursor: pointer;
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.option-btn:hover:not(:disabled) {
  border-color: var(--primary-light);
  background: #fdf2f8;
  transform: translateY(-2px);
}

.option-btn.correct {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  border-color: #10b981;
  color: #065f46;
}

.option-btn.wrong {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  border-color: #ef4444;
  color: #991b1b;
}

.option-btn:disabled {
  cursor: not-allowed;
}

.option-icon {
  font-size: 20px;
}

/* 反馈 */
.feedback-box {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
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
  font-size: 32px;
}

.feedback-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
}

.feedback-text strong {
  font-size: 16px;
}

.next-btn {
  flex-shrink: 0;
}

/* 结果页 */
.result-phase {
  display: flex;
  justify-content: center;
}

.result-card {
  max-width: 560px;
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
}

.wrong-char-item:hover {
  transform: scale(1.1);
}

.wc-hiragana { font-size: 24px; font-weight: 700; color: var(--primary); }
.wc-katakana { font-size: 14px; color: var(--secondary); font-weight: 600; }
.wc-romaji { font-size: 11px; color: #9ca3af; }
.wc-speak { font-size: 14px; }

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .q-char { font-size: 72px; }
  .options-grid { grid-template-columns: 1fr 1fr; }
  .option-btn { padding: 16px; font-size: 22px; }
}
</style>
