<template>
  <div class="quiz-view">
    <!-- 头部 -->
    <div class="quiz-header">
      <router-link :to="`/drums/lesson/${rhythmId}`" class="back-link">← 返回课程</router-link>
      <h1 class="quiz-title">节奏测验 · {{ rhythm?.name }}</h1>
    </div>

    <!-- 进度条 -->
    <div class="quiz-progress">
      <div class="qp-bar">
        <div class="qp-fill" :style="{ width: `${progressPct}%` }"></div>
      </div>
      <span class="qp-text">{{ currentIdx + 1 }} / {{ questions.length }}</span>
    </div>

    <!-- 结果页 -->
    <div v-if="finished" class="result-card">
      <div class="result-emoji">{{ scoreEmoji }}</div>
      <h2 class="result-score">{{ finalScore }}分</h2>
      <p class="result-msg">{{ resultMsg }}</p>
      <div class="result-detail">
        答对 {{ correctCount }} / {{ questions.length }} 题
      </div>
      <div class="result-actions">
        <button class="r-btn retry" @click="restart">重新测验</button>
        <router-link :to="`/drums/lesson/${rhythmId}`" class="r-btn back">返回课程</router-link>
        <router-link
          v-if="rhythm && rhythm.id < 16 && progress.isUnlocked(rhythm.id + 1)"
          :to="`/drums/lesson/${rhythm.id + 1}`"
          class="r-btn next"
        >
          下一节奏 →
        </router-link>
      </div>
    </div>

    <!-- 题目卡片 -->
    <template v-else-if="currentQuestion">
      <!-- 播放按钮 -->
      <div class="listen-area" v-if="rhythm">
        <button class="listen-btn" @click="playCurrentRhythm">
          🎵 听一遍节奏
        </button>
        <span class="listen-hint">再次确认节奏型</span>
      </div>

      <div class="question-card" :class="{ answered: selectedAnswer !== null }">
        <div class="q-num">第 {{ currentIdx + 1 }} 题</div>
        <div class="q-text">{{ currentQuestion.question }}</div>

        <!-- 选项 -->
        <div class="options-list">
          <button
            v-for="(opt, idx) in currentQuestion.options"
            :key="idx"
            class="option-btn"
            :class="getOptionClass(idx)"
            :disabled="selectedAnswer !== null"
            @click="selectAnswer(idx)"
          >
            <span class="option-letter">{{ letters[idx] }}</span>
            <span class="option-text">{{ opt }}</span>
            <span class="option-mark" v-if="selectedAnswer !== null">
              <span v-if="idx === currentQuestion.answer">✓</span>
              <span v-else-if="idx === selectedAnswer && selectedAnswer !== currentQuestion.answer">✗</span>
            </span>
          </button>
        </div>

        <!-- 解析 -->
        <div class="explanation" v-if="selectedAnswer !== null">
          <div class="exp-header">
            <span v-if="isCorrect">✅ 回答正确！</span>
            <span v-else>❌ 回答有误</span>
          </div>
          <p class="exp-text">{{ currentQuestion.explanation }}</p>
        </div>
      </div>

      <!-- 下一题按钮 -->
      <div class="next-area" v-if="selectedAnswer !== null">
        <button class="next-btn" @click="nextQuestion">
          {{ currentIdx < questions.length - 1 ? '下一题 →' : '查看结果 →' }}
        </button>
      </div>
    </template>

    <!-- 无题目 -->
    <div v-else class="no-quiz">
      <p>该节奏型暂无测验题，请先完成课程学习。</p>
      <router-link :to="`/drums/lesson/${rhythmId}`" class="r-btn back">返回课程</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { getRhythm } from '../../data/drums/rhythms.js'
import { quizQuestions } from '../../data/drums/rhythms.js'
import { drumsProgress as progress } from '../../stores/drumsProgress.js'
import { playRhythm, resumeAudio } from '../../utils/drumAudio.js'

const route = useRoute()
const rhythmId = computed(() => Number(route.params.id))
const rhythm = computed(() => getRhythm(rhythmId.value))

// 筛选当前节奏型的题目（包含相关题目）
const questions = computed(() => {
  const rid = rhythmId.value
  const specific = quizQuestions.filter(q => q.rhythmId === rid)
  // 如果该节奏型没有专属题，从全部题中随机取3道
  if (specific.length === 0) {
    return quizQuestions.slice(0, 3)
  }
  return specific
})

const letters = ['A', 'B', 'C', 'D']

const currentIdx = ref(0)
const selectedAnswer = ref(null)
const answers = ref([])
const finished = ref(false)

const currentQuestion = computed(() => questions.value[currentIdx.value] || null)
const progressPct = computed(() => ((currentIdx.value) / questions.value.length) * 100)
const isCorrect = computed(() =>
  selectedAnswer.value === currentQuestion.value?.answer
)

function selectAnswer(idx) {
  if (selectedAnswer.value !== null) return
  selectedAnswer.value = idx
  answers.value.push({
    question: currentIdx.value,
    selected: idx,
    correct: idx === currentQuestion.value.answer,
  })
}

function nextQuestion() {
  if (currentIdx.value < questions.value.length - 1) {
    currentIdx.value++
    selectedAnswer.value = null
  } else {
    finishQuiz()
  }
}

function finishQuiz() {
  finished.value = true
  progress.markCompleted(rhythmId.value)
  progress.saveQuizScore(rhythmId.value, finalScore.value)
}

const correctCount = computed(() => answers.value.filter(a => a.correct).length)
const finalScore = computed(() => {
  if (questions.value.length === 0) return 0
  return Math.round((correctCount.value / questions.value.length) * 100)
})

const scoreEmoji = computed(() => {
  const s = finalScore.value
  if (s === 100) return '🏆'
  if (s >= 80) return '🎉'
  if (s >= 60) return '😊'
  return '💪'
})

const resultMsg = computed(() => {
  const s = finalScore.value
  if (s === 100) return '满分！你已完全掌握这个节奏型！'
  if (s >= 80) return '非常好！继续练习更上一层楼！'
  if (s >= 60) return '不错，再多练习几遍吧！'
  return '还需加强，回去多听多练！'
})

function getOptionClass(idx) {
  if (selectedAnswer.value === null) return ''
  if (idx === currentQuestion.value.answer) return 'correct'
  if (idx === selectedAnswer.value) return 'wrong'
  return 'dim'
}

function restart() {
  currentIdx.value = 0
  selectedAnswer.value = null
  answers.value = []
  finished.value = false
}

function playCurrentRhythm() {
  resumeAudio()
  if (rhythm.value) {
    playRhythm(rhythm.value, 80)
  }
}
</script>

<style scoped>
.quiz-view {
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.quiz-header {
  display: flex; flex-direction: column; gap: 8px;
}
.back-link { color: #9ca3af; text-decoration: none; font-size: 14px; transition: color 0.2s; }
.back-link:hover { color: #f97316; }
.quiz-title { font-size: 22px; font-weight: 800; color: #1f2937; }

/* 进度 */
.quiz-progress { display: flex; align-items: center; gap: 12px; }
.qp-bar { flex: 1; height: 8px; background: #f3f4f6; border-radius: 4px; overflow: hidden; }
.qp-fill {
  height: 100%; background: linear-gradient(90deg, #f97316, #ef4444);
  border-radius: 4px; transition: width 0.4s ease;
}
.qp-text { font-size: 13px; color: #9ca3af; white-space: nowrap; }

/* 听节奏 */
.listen-area { display: flex; align-items: center; gap: 12px; }
.listen-btn {
  padding: 10px 20px; border-radius: 10px; border: 1px solid #fed7aa;
  background: #fff7ed; color: #f97316; font-size: 14px; font-weight: 600;
  cursor: pointer; transition: all 0.2s;
}
.listen-btn:hover { background: #ffedd5; }
.listen-hint { font-size: 12px; color: #9ca3af; }

/* 题目卡片 */
.question-card {
  background: white; border-radius: 20px; padding: 28px;
  border: 1px solid #f3f4f6; box-shadow: 0 4px 16px rgba(0,0,0,0.06);
  transition: border-color 0.3s;
}
.question-card.answered { border-color: #fed7aa; }
.q-num { font-size: 12px; color: #9ca3af; font-weight: 600; margin-bottom: 8px; }
.q-text { font-size: 18px; font-weight: 700; color: #1f2937; line-height: 1.5; margin-bottom: 24px; }

/* 选项 */
.options-list { display: flex; flex-direction: column; gap: 10px; }
.option-btn {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 18px; border-radius: 12px;
  border: 2px solid #f3f4f6; background: white;
  text-align: left; cursor: pointer; transition: all 0.2s; width: 100%;
}
.option-btn:hover:not(:disabled) { border-color: #f97316; background: #fff7ed; }
.option-btn.correct { border-color: #10b981; background: #f0fdf4; }
.option-btn.wrong   { border-color: #ef4444; background: #fef2f2; }
.option-btn.dim     { opacity: 0.5; }
.option-btn:disabled { cursor: default; }

.option-letter {
  width: 28px; height: 28px; border-radius: 50%;
  background: #f3f4f6; display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700; color: #374151; flex-shrink: 0;
}
.option-btn.correct .option-letter { background: #10b981; color: white; }
.option-btn.wrong .option-letter   { background: #ef4444; color: white; }

.option-text { flex: 1; font-size: 15px; color: #374151; }
.option-mark { font-size: 18px; flex-shrink: 0; }
.option-btn.correct .option-mark { color: #10b981; }
.option-btn.wrong .option-mark   { color: #ef4444; }

/* 解析 */
.explanation {
  margin-top: 20px; padding: 16px;
  background: #f9fafb; border-radius: 12px; border: 1px solid #e5e7eb;
}
.exp-header { font-size: 14px; font-weight: 700; margin-bottom: 8px; color: #374151; }
.exp-text { font-size: 13px; color: #6b7280; line-height: 1.6; }

/* 下一题 */
.next-area { display: flex; justify-content: flex-end; }
.next-btn {
  padding: 12px 28px; border-radius: 12px; border: none;
  background: linear-gradient(135deg, #f97316, #ef4444);
  color: white; font-size: 15px; font-weight: 700; cursor: pointer; transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}
.next-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(249, 115, 22, 0.4); }

/* 结果页 */
.result-card {
  background: white; border-radius: 24px; padding: 48px 32px;
  text-align: center; border: 1px solid #f3f4f6;
  box-shadow: 0 8px 32px rgba(0,0,0,0.08);
}
.result-emoji { font-size: 64px; margin-bottom: 16px; }
.result-score {
  font-size: 56px; font-weight: 900;
  background: linear-gradient(135deg, #f97316, #ef4444);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text; line-height: 1; margin-bottom: 12px;
}
.result-msg { font-size: 16px; color: #374151; margin-bottom: 8px; }
.result-detail { font-size: 14px; color: #9ca3af; margin-bottom: 32px; }
.result-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.r-btn {
  padding: 12px 24px; border-radius: 12px; border: none;
  font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s;
  text-decoration: none; display: inline-flex; align-items: center;
}
.r-btn.retry { background: white; border: 1px solid #e5e7eb; color: #374151; }
.r-btn.retry:hover { border-color: #f97316; color: #f97316; }
.r-btn.back  { background: #f3f4f6; color: #374151; }
.r-btn.back:hover { background: #e5e7eb; }
.r-btn.next  {
  background: linear-gradient(135deg, #f97316, #ef4444);
  color: white; box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}
.r-btn.next:hover { transform: translateY(-2px); }

.no-quiz {
  text-align: center; padding: 48px; color: #9ca3af;
  display: flex; flex-direction: column; gap: 16px; align-items: center;
}
</style>
