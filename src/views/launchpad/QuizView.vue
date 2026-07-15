<template>
  <div class="quiz-view">
    <!-- 测试未开始 -->
    <div v-if="phase === 'intro'" class="quiz-intro">
      <div class="intro-icon">📝</div>
      <h1>{{ quizTitle }}</h1>
      <p>共 {{ questions.length }} 道题，60分及以上通过</p>
      <div class="intro-rules">
        <div class="rule-item">
          <span class="rule-icon">✓</span>
          <span>每题作答后立即显示解析</span>
        </div>
        <div class="rule-item">
          <span class="rule-icon">✓</span>
          <span>答对得分，答错不扣分</span>
        </div>
        <div class="rule-item">
          <span class="rule-icon">✓</span>
          <span>可以多次参加，保留最高分</span>
        </div>
      </div>
      <div class="intro-actions">
        <router-link :to="backPath" class="btn-back">← 返回</router-link>
        <button class="btn-start" @click="startQuiz">开始测试 →</button>
      </div>
    </div>

    <!-- 答题中 -->
    <div v-else-if="phase === 'answering'" class="quiz-answering">
      <!-- 进度条 -->
      <div class="quiz-progress">
        <div class="progress-info">
          <span class="q-num">第 {{ currentIndex + 1 }} / {{ questions.length }} 题</span>
          <span class="q-score">当前得分：{{ currentScore }}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: `${((currentIndex) / questions.length) * 100}%` }"></div>
        </div>
        <!-- 题目状态点 -->
        <div class="q-dots">
          <span
            v-for="(q, i) in questions"
            :key="i"
            class="q-dot"
            :class="{
              current: i === currentIndex,
              correct: answers[i] === true,
              wrong: answers[i] === false,
            }"
          ></span>
        </div>
      </div>

      <!-- 题目卡片 -->
      <div class="question-card" :class="{ answered: answered }">
        <!-- 题型标签 -->
        <div class="q-type-badge">
          <span v-if="currentQ.type === 'single'">单选题</span>
          <span v-else-if="currentQ.type === 'judge'">判断题</span>
        </div>

        <!-- 题目 -->
        <h2 class="question-text">{{ currentQ.question }}</h2>

        <!-- 选项 -->
        <div class="options-list">
          <button
            v-for="(opt, i) in currentQ.options"
            :key="i"
            class="option-btn"
            :class="getOptionClass(i)"
            :disabled="answered"
            @click="selectAnswer(i)"
          >
            <span class="option-letter">{{ ['A', 'B', 'C', 'D'][i] }}</span>
            <span class="option-text">{{ opt }}</span>
            <span v-if="answered && i === currentQ.answer" class="option-mark correct-mark">✓</span>
            <span v-else-if="answered && i === selectedAnswer && i !== currentQ.answer" class="option-mark wrong-mark">✗</span>
          </button>
        </div>

        <!-- 解析 -->
        <transition name="slide-down">
          <div v-if="answered" class="explanation" :class="isCorrect ? 'correct-exp' : 'wrong-exp'">
            <div class="exp-header">
              <span class="exp-icon">{{ isCorrect ? '🎉' : '💡' }}</span>
              <span class="exp-title">{{ isCorrect ? '回答正确！' : '回答错误' }}</span>
            </div>
            <p class="exp-text">{{ currentQ.explanation }}</p>
          </div>
        </transition>
      </div>

      <!-- 下一题按钮 -->
      <div class="quiz-actions" v-if="answered">
        <button
          v-if="currentIndex < questions.length - 1"
          class="btn-next"
          @click="nextQuestion"
        >
          下一题 →
        </button>
        <button
          v-else
          class="btn-finish"
          @click="finishQuiz"
        >
          查看结果 🏆
        </button>
      </div>
    </div>

    <!-- 结果页 -->
    <div v-else-if="phase === 'result'" class="quiz-result">
      <!-- 分数展示 -->
      <div class="result-score-card" :class="passed ? 'passed' : 'failed'">
        <div class="result-icon">{{ passed ? '🏆' : '📚' }}</div>
        <div class="result-score">{{ finalScore }}</div>
        <div class="result-label">分</div>
        <div class="result-status">{{ passed ? '恭喜通过！' : '继续加油！' }}</div>
        <div class="result-detail">
          答对 {{ correctCount }} / {{ questions.length }} 题
        </div>
      </div>

      <!-- 答题详情 -->
      <div class="result-details">
        <h3>答题详情</h3>
        <div class="detail-list">
          <div
            v-for="(q, i) in questions"
            :key="i"
            class="detail-item"
            :class="answers[i] ? 'detail-correct' : 'detail-wrong'"
          >
            <span class="detail-num">{{ i + 1 }}</span>
            <span class="detail-q">{{ q.question }}</span>
            <span class="detail-mark">{{ answers[i] ? '✓' : '✗' }}</span>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="result-actions">
        <button class="btn-retry" @click="retryQuiz">重新测试</button>
        <router-link :to="backPath" class="btn-back-list">返回课程列表</router-link>
        <router-link
          v-if="passed && chapterId !== 0"
          to="/launchpad/certificate"
          class="btn-certificate"
        >
          查看证书 🎓
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getQuizByChapter } from '../../data/launchpad/quizzes.js'
import { chapters } from '../../data/launchpad/chapters.js'
import { useLaunchpadStore } from '../../stores/launchpadProgress.js'

const route = useRoute()
const store = useLaunchpadStore()

const chapterId = computed(() => Number(route.params.chapterId))
const questions = computed(() => getQuizByChapter(chapterId.value))

const quizTitle = computed(() => {
  if (chapterId.value === 0) return '综合测试'
  const ch = chapters.find(c => c.id === chapterId.value)
  return ch ? `第 ${ch.id} 章测试：${ch.title}` : '章节测试'
})

const backPath = computed(() =>
  chapterId.value === 0 ? '/launchpad' : `/launchpad/chapter/${chapterId.value}`
)

// 状态
const phase = ref('intro') // intro | answering | result
const currentIndex = ref(0)
const selectedAnswer = ref(null)
const answered = ref(false)
const answers = ref([]) // true/false 数组
const isCorrect = ref(false)

const currentQ = computed(() => questions.value[currentIndex.value])

const currentScore = computed(() => {
  const correct = answers.value.filter(Boolean).length
  return Math.round((correct / questions.value.length) * 100)
})

const correctCount = computed(() => answers.value.filter(Boolean).length)

const finalScore = computed(() => {
  return Math.round((correctCount.value / questions.value.length) * 100)
})

const passed = computed(() => finalScore.value >= 60)

function startQuiz() {
  phase.value = 'answering'
  currentIndex.value = 0
  selectedAnswer.value = null
  answered.value = false
  answers.value = []
  isCorrect.value = false
}

function selectAnswer(i) {
  if (answered.value) return
  selectedAnswer.value = i
  answered.value = true
  isCorrect.value = i === currentQ.value.answer
  answers.value.push(isCorrect.value)
}

function getOptionClass(i) {
  if (!answered.value) {
    return selectedAnswer.value === i ? 'selected' : ''
  }
  if (i === currentQ.value.answer) return 'correct'
  if (i === selectedAnswer.value && i !== currentQ.value.answer) return 'wrong'
  return 'dimmed'
}

function nextQuestion() {
  currentIndex.value++
  selectedAnswer.value = null
  answered.value = false
  isCorrect.value = false
}

function finishQuiz() {
  phase.value = 'result'
  store.saveQuizScore(chapterId.value, finalScore.value)
}

function retryQuiz() {
  startQuiz()
}
</script>

<style scoped>
.quiz-view {
  max-width: 700px;
  margin: 0 auto;
}

/* 介绍页 */
.quiz-intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 48px 24px;
  text-align: center;
}

.intro-icon {
  font-size: 64px;
}

.quiz-intro h1 {
  font-size: 28px;
  font-weight: 800;
  color: #f1f5f9;
}

.quiz-intro p {
  color: #64748b;
  font-size: 16px;
}

.intro-rules {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #12121a;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #1f2937;
  width: 100%;
  max-width: 400px;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #94a3b8;
}

.rule-icon {
  width: 24px;
  height: 24px;
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.intro-actions {
  display: flex;
  gap: 16px;
}

.btn-back {
  padding: 12px 24px;
  border-radius: 12px;
  border: 1px solid #374151;
  background: transparent;
  color: #94a3b8;
  font-size: 15px;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.2s;
}

.btn-back:hover { border-color: #8b5cf6; color: #c4b5fd; }

.btn-start {
  padding: 12px 32px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 16px rgba(139, 92, 246, 0.3);
}

.btn-start:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
}

/* 答题区 */
.quiz-answering {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 进度 */
.quiz-progress {
  background: #12121a;
  border-radius: 16px;
  padding: 16px 20px;
  border: 1px solid #1f2937;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.q-num {
  font-size: 14px;
  font-weight: 600;
  color: #94a3b8;
}

.q-score {
  font-size: 14px;
  font-weight: 600;
  color: #8b5cf6;
}

.progress-track {
  height: 6px;
  background: #1f2937;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 12px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #8b5cf6, #06b6d4);
  border-radius: 3px;
  transition: width 0.4s ease;
}

.q-dots {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.q-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #1f2937;
  transition: all 0.3s;
}

.q-dot.current {
  background: #8b5cf6;
  box-shadow: 0 0 6px rgba(139, 92, 246, 0.6);
}

.q-dot.correct { background: #10b981; }
.q-dot.wrong { background: #ef4444; }

/* 题目卡片 */
.question-card {
  background: #12121a;
  border-radius: 20px;
  padding: 32px;
  border: 1px solid #1f2937;
  transition: border-color 0.3s;
}

.question-card.answered {
  border-color: #374151;
}

.q-type-badge {
  display: inline-flex;
  padding: 3px 12px;
  border-radius: 20px;
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 16px;
}

.question-text {
  font-size: 20px;
  font-weight: 700;
  color: #f1f5f9;
  line-height: 1.5;
  margin-bottom: 28px;
}

/* 选项 */
.options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-btn {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  border-radius: 12px;
  border: 1px solid #1f2937;
  background: #0a0a0f;
  color: #94a3b8;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  width: 100%;
}

.option-btn:not(:disabled):hover {
  border-color: #8b5cf6;
  color: #c4b5fd;
  background: rgba(139, 92, 246, 0.05);
}

.option-btn.selected {
  border-color: #8b5cf6;
  background: rgba(139, 92, 246, 0.1);
  color: #c4b5fd;
}

.option-btn.correct {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.1);
  color: #6ee7b7;
}

.option-btn.wrong {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
  color: #fca5a5;
}

.option-btn.dimmed {
  opacity: 0.4;
}

.option-letter {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #1f2937;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.option-text {
  flex: 1;
}

.option-mark {
  font-size: 18px;
  font-weight: 700;
  flex-shrink: 0;
}

.correct-mark { color: #10b981; }
.wrong-mark { color: #ef4444; }

/* 解析 */
.explanation {
  margin-top: 20px;
  border-radius: 12px;
  padding: 16px 20px;
}

.correct-exp {
  background: rgba(16, 185, 129, 0.08);
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.wrong-exp {
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.exp-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.exp-icon { font-size: 18px; }

.exp-title {
  font-size: 14px;
  font-weight: 700;
  color: #f1f5f9;
}

.exp-text {
  font-size: 13px;
  color: #94a3b8;
  line-height: 1.6;
}

.slide-down-enter-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

/* 操作按钮 */
.quiz-actions {
  display: flex;
  justify-content: flex-end;
}

.btn-next, .btn-finish {
  padding: 12px 32px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-next:hover, .btn-finish:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(139, 92, 246, 0.3);
}

/* 结果页 */
.quiz-result {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.result-score-card {
  background: #12121a;
  border-radius: 24px;
  padding: 48px;
  text-align: center;
  border: 1px solid #1f2937;
}

.result-score-card.passed {
  border-color: rgba(16, 185, 129, 0.3);
  background: linear-gradient(135deg, #12121a, rgba(16, 185, 129, 0.05));
}

.result-score-card.failed {
  border-color: rgba(139, 92, 246, 0.3);
}

.result-icon { font-size: 56px; margin-bottom: 16px; }

.result-score {
  font-size: 80px;
  font-weight: 900;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
}

.result-label {
  font-size: 24px;
  color: #64748b;
  margin-bottom: 12px;
}

.result-status {
  font-size: 22px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 8px;
}

.result-detail {
  font-size: 14px;
  color: #64748b;
}

/* 答题详情 */
.result-details {
  background: #12121a;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #1f2937;
}

.result-details h3 {
  font-size: 16px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 16px;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 13px;
}

.detail-correct {
  background: rgba(16, 185, 129, 0.06);
  border: 1px solid rgba(16, 185, 129, 0.15);
}

.detail-wrong {
  background: rgba(239, 68, 68, 0.06);
  border: 1px solid rgba(239, 68, 68, 0.15);
}

.detail-num {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: #1f2937;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #94a3b8;
  flex-shrink: 0;
}

.detail-q {
  flex: 1;
  color: #94a3b8;
}

.detail-mark {
  font-size: 16px;
  font-weight: 700;
  flex-shrink: 0;
}

.detail-correct .detail-mark { color: #10b981; }
.detail-wrong .detail-mark { color: #ef4444; }

/* 结果操作 */
.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-retry {
  padding: 12px 24px;
  border-radius: 12px;
  border: 1px solid #374151;
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-retry:hover { border-color: #8b5cf6; color: #c4b5fd; }

.btn-back-list {
  padding: 12px 24px;
  border-radius: 12px;
  border: 1px solid #374151;
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
}

.btn-back-list:hover { border-color: #06b6d4; color: #67e8f9; }

.btn-certificate {
  padding: 12px 24px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #eab308, #f97316);
  color: white;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s;
}

.btn-certificate:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(234, 179, 8, 0.3);
}
</style>
