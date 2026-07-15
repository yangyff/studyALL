<template>
  <div class="study-view">
    <!-- 头部 -->
    <div class="study-header">
      <button class="back-btn" @click="$router.push('/japanese/n2vocab')">← 返回</button>
      <div class="header-info">
        <h1 class="study-title">{{ isReview ? '🔄 复习' : `Day ${dayNum} 闪卡学习` }}</h1>
        <span class="word-count">{{ currentIdx + 1 }} / {{ words.length }}</span>
      </div>
    </div>

    <!-- 进度条 -->
    <div class="progress-bar-wrap">
      <div class="pb-fill" :style="{ width: progressPct + '%' }"></div>
    </div>

    <!-- 完成页 -->
    <div v-if="finished" class="finish-card">
      <div class="fc-emoji">🎉</div>
      <h2 class="fc-title">今日闪卡完成！</h2>
      <div class="fc-stats">
        <div class="fcs"><div class="fcs-v green">{{ knowCount }}</div><div class="fcs-l">记住了</div></div>
        <div class="fcs"><div class="fcs-v yellow">{{ fuzzyCount }}</div><div class="fcs-l">模糊</div></div>
        <div class="fcs"><div class="fcs-v red">{{ forgotCount }}</div><div class="fcs-l">忘了</div></div>
      </div>
      <p class="fc-msg">{{ finishMsg }}</p>
      <div class="fc-actions">
        <button class="fc-btn retry" @click="restart">重新过一遍</button>
        <button class="fc-btn quiz" v-if="!isReview" @click="goQuiz">去做测验 📝</button>
        <button class="fc-btn back" @click="$router.push('/japanese/n2vocab')">返回首页</button>
      </div>
    </div>

    <!-- 闪卡 -->
    <div v-else-if="current" class="card-area">
      <div
        class="flash-card"
        :class="{ flipped }"
        @click="flip"
      >
        <div class="card-inner">
          <!-- 正面 -->
          <div class="card-front">
            <div class="card-pos">{{ current.pos }}</div>
            <div class="card-word">{{ current.word }}</div>
            <div class="card-reading" v-if="current.reading !== current.word">
              {{ current.reading }}
            </div>
            <button class="speak-btn" @click.stop="speak(current.reading)">🔊</button>
            <div class="card-hint">点击翻转查看含义</div>
          </div>
          <!-- 背面 -->
          <div class="card-back">
            <div class="card-word-sm">{{ current.word }}</div>
            <div class="card-meaning">{{ current.meaning }}</div>
            <button class="speak-btn back-speak" @click.stop="speak(current.reading)">🔊</button>
          </div>
        </div>
      </div>

      <!-- 操作按钮（翻转后显示） -->
      <transition name="fade">
        <div class="answer-btns" v-if="flipped">
          <button class="ab-btn forgot" @click="answer('forgot')">
            😵 忘了
          </button>
          <button class="ab-btn fuzzy" @click="answer('fuzzy')">
            🤔 模糊
          </button>
          <button class="ab-btn know" @click="answer('know')">
            😎 记住了
          </button>
        </div>
      </transition>

      <!-- 未翻转时的提示 -->
      <div class="flip-hint" v-if="!flipped">
        👆 点击卡片翻转
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { n2Store as store } from '../../stores/n2Progress.js'
import { dayPlan, n2words } from '../../data/n2words.js'
import { speak as ttsSpeak } from '../../utils/tts.js'

const route = useRoute()
const router = useRouter()

const isReview = route.path.includes('/review')
const dayNum = isReview ? null : Number(route.params.day)

const words = computed(() => {
  if (isReview) {
    return store.getDueWords(store.elapsedDays)
  }
  const plan = dayPlan.find(p => p.day === dayNum)
  return plan ? plan.words : []
})

const currentIdx = ref(0)
const flipped = ref(false)
const finished = ref(false)
const knowCount = ref(0)
const fuzzyCount = ref(0)
const forgotCount = ref(0)

const current = computed(() => words.value[currentIdx.value] ?? null)
const progressPct = computed(() => Math.round((currentIdx.value / words.value.length) * 100))

const finishMsg = computed(() => {
  const rate = knowCount.value / words.value.length
  if (rate >= 0.8) return '太棒了！记忆效果很好，可以去做测验了！'
  if (rate >= 0.5) return '不错！模糊的词汇明天会回来复习。'
  return '没关系，系统会安排这些词更早复习。加油！'
})

onMounted(() => {
  if (current.value) {
    store.markSeen(current.value.id)
  }
})

function flip() {
  if (!flipped.value) flipped.value = true
}

function speak(text) {
  ttsSpeak(text)
}

function answer(type) {
  const w = current.value
  if (!w) return
  const day = store.elapsedDays
  if (type === 'know') {
    store.answerCorrect(w.id, day)
    knowCount.value++
  } else if (type === 'fuzzy') {
    store.answerCorrect(w.id, day)
    fuzzyCount.value++
  } else {
    store.answerWrong(w.id, day)
    forgotCount.value++
  }

  flipped.value = false
  if (currentIdx.value + 1 >= words.value.length) {
    if (!isReview) {
      store.completeDay(dayNum)
    }
    finished.value = true
  } else {
    currentIdx.value++
    setTimeout(() => {
      if (words.value[currentIdx.value]) {
        store.markSeen(words.value[currentIdx.value].id)
      }
    }, 0)
  }
}

function restart() {
  currentIdx.value = 0
  flipped.value = false
  finished.value = false
  knowCount.value = 0
  fuzzyCount.value = 0
  forgotCount.value = 0
}

function goQuiz() {
  router.push(`/japanese/n2vocab/quiz/${dayNum}`)
}
</script>

<style scoped>
.study-view {
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.study-header {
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
  padding: 6px 0;
}

.header-info {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.study-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.word-count {
  font-size: 14px;
  color: #9ca3af;
  font-weight: 600;
}

.progress-bar-wrap {
  height: 6px;
  background: #f3e8ff;
  border-radius: 3px;
  overflow: hidden;
}

.pb-fill {
  height: 100%;
  background: linear-gradient(90deg, #e85d9a, #7c3aed);
  border-radius: 3px;
  transition: width 0.4s ease;
}

/* 闪卡 */
.card-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.flash-card {
  width: 100%;
  max-width: 560px;
  height: 300px;
  perspective: 1000px;
  cursor: pointer;
}

.card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.55s cubic-bezier(0.4,0,0.2,1);
  transform-style: preserve-3d;
}

.flash-card.flipped .card-inner {
  transform: rotateY(180deg);
}

.card-front,
.card-back {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  gap: 12px;
  box-shadow: 0 8px 32px rgba(124,58,237,0.12);
}

.card-front {
  background: linear-gradient(135deg, #fdf2f8, #ede9fe);
  border: 2px solid #e9d5ff;
}

.card-back {
  background: linear-gradient(135deg, #e0f2fe, #dbeafe);
  border: 2px solid #bfdbfe;
  transform: rotateY(180deg);
}

.card-pos {
  font-size: 12px;
  color: #9ca3af;
  background: white;
  padding: 3px 10px;
  border-radius: 20px;
}

.card-word {
  font-size: 52px;
  font-weight: 800;
  color: #1f2937;
  text-align: center;
}

.card-word-sm {
  font-size: 24px;
  font-weight: 700;
  color: #374151;
}

.card-reading {
  font-size: 20px;
  color: #7c3aed;
}

.card-meaning {
  font-size: 22px;
  font-weight: 700;
  color: #1e40af;
  text-align: center;
}

.card-hint {
  font-size: 12px;
  color: #c4b5fd;
  margin-top: 8px;
}

.speak-btn, .back-speak {
  background: rgba(124,58,237,0.1);
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.15s;
  position: absolute;
  bottom: 16px;
  right: 16px;
}

.speak-btn:hover { background: rgba(124,58,237,0.2); }

/* 按钮 */
.answer-btns {
  display: flex;
  gap: 16px;
  width: 100%;
  max-width: 560px;
}

.ab-btn {
  flex: 1;
  padding: 14px;
  border: none;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.ab-btn.forgot {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  color: #991b1b;
}
.ab-btn.forgot:hover { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; transform: translateY(-2px); }

.ab-btn.fuzzy {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #78350f;
}
.ab-btn.fuzzy:hover { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; transform: translateY(-2px); }

.ab-btn.know {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  color: #065f46;
}
.ab-btn.know:hover { background: linear-gradient(135deg, #10b981, #059669); color: white; transform: translateY(-2px); }

.flip-hint {
  font-size: 13px;
  color: #c4b5fd;
  text-align: center;
}

/* 完成页 */
.finish-card {
  background: white;
  border-radius: 24px;
  padding: 48px 32px;
  text-align: center;
  box-shadow: 0 8px 32px rgba(124,58,237,0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.fc-emoji { font-size: 60px; }
.fc-title { font-size: 26px; font-weight: 800; color: #1f2937; }

.fc-stats {
  display: flex;
  gap: 32px;
}

.fcs { text-align: center; }
.fcs-v { font-size: 32px; font-weight: 800; }
.fcs-v.green { color: #10b981; }
.fcs-v.yellow { color: #f59e0b; }
.fcs-v.red { color: #ef4444; }
.fcs-l { font-size: 12px; color: #9ca3af; margin-top: 2px; }

.fc-msg { font-size: 15px; color: #6b7280; max-width: 340px; line-height: 1.6; }

.fc-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.fc-btn {
  padding: 12px 24px;
  border-radius: 12px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.fc-btn.retry { background: #ede9fe; color: #7c3aed; }
.fc-btn.retry:hover { background: #7c3aed; color: white; }

.fc-btn.quiz { background: linear-gradient(135deg, #e85d9a, #7c3aed); color: white; }
.fc-btn.quiz:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(124,58,237,0.4); }

.fc-btn.back { background: #f3f4f6; color: #374151; }
.fc-btn.back:hover { background: #e5e7eb; }

/* 动画 */
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
