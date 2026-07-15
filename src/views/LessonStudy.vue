<template>
  <div class="lesson-study">
    <!-- 顶部导航 -->
    <div class="study-header">
      <button class="btn btn-secondary back-btn" @click="$router.push('/japanese/lessons')">
        ← 返回
      </button>
      <div class="lesson-progress">
        <span class="lesson-title-small">{{ lesson?.title }}</span>
        <div class="step-dots">
          <span
            v-for="(_, i) in lesson?.characters"
            :key="i"
            class="step-dot"
            :class="{ active: i === currentIndex, done: i < currentIndex }"
          ></span>
        </div>
      </div>
      <div class="step-counter">{{ currentIndex + 1 }} / {{ lesson?.characters.length }}</div>
    </div>

    <!-- 学习阶段 -->
    <div v-if="phase === 'learn'" class="learn-phase">
      <!-- 翻转卡片 -->
      <div class="card-container" @click="flipCard">
        <div class="flip-card" :class="{ flipped: isFlipped }">
          <!-- 正面：假名 -->
          <div class="card-face card-front">
            <div class="card-hint">点击翻转查看详情</div>
            <div class="char-display">
              <div class="hiragana-big">{{ currentChar.hiragana }}</div>
              <div class="katakana-small">{{ currentChar.katakana }}</div>
            </div>
            <button class="speak-btn" @click.stop="speakChar">
              🔊 听发音
            </button>
          </div>

          <!-- 背面：详情 -->
          <div class="card-face card-back">
            <div class="card-hint">记住了吗？</div>
            <div class="char-detail">
              <div class="detail-row">
                <span class="detail-label">平假名</span>
                <span class="detail-value hiragana">{{ currentChar.hiragana }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">片假名</span>
                <span class="detail-value katakana">{{ currentChar.katakana }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">罗马音</span>
                <span class="detail-value romaji">{{ currentChar.romaji }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">发音</span>
                <span class="detail-value meaning">{{ currentChar.meaning }}</span>
              </div>
              <div class="mnemonic-box">
                <span class="mnemonic-label">💡 记忆口诀</span>
                <p class="mnemonic-text">{{ currentChar.mnemonic }}</p>
              </div>
            </div>
            <button class="speak-btn" @click.stop="speakChar">
              🔊 再听一遍
            </button>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="learn-actions">
        <button
          v-if="currentIndex > 0"
          class="btn btn-secondary"
          @click="prevChar"
        >← 上一个</button>

        <div class="memory-btns" v-if="isFlipped">
          <button class="btn memory-btn hard" @click="markMemory('hard')">
            😓 还需练习
          </button>
          <button class="btn memory-btn easy" @click="markMemory('easy')">
            😊 记住了！
          </button>
        </div>

        <button
          v-if="!isFlipped"
          class="btn btn-primary"
          @click="nextChar"
        >
          {{ currentIndex < lesson.characters.length - 1 ? '下一个 →' : '完成学习 ✓' }}
        </button>
      </div>

      <!-- 所有假名缩略 -->
      <div class="chars-overview">
        <div
          v-for="(char, i) in lesson.characters"
          :key="char.romaji"
          class="char-thumb"
          :class="{
            active: i === currentIndex,
            memorized: memorized.includes(i),
            hard: hardOnes.includes(i)
          }"
          @click="jumpTo(i)"
        >
          <span class="thumb-char">{{ char.hiragana }}</span>
          <span class="thumb-romaji">{{ char.romaji }}</span>
        </div>
      </div>
    </div>

    <!-- 完成阶段 -->
    <div v-if="phase === 'complete'" class="complete-phase">
      <div class="complete-card card">
        <div class="complete-icon">🎉</div>
        <h2>本课学习完成！</h2>
        <p>你已经学习了 <strong>{{ lesson.characters.length }}</strong> 个假名</p>

        <div class="learned-chars">
          <div
            v-for="char in lesson.characters"
            :key="char.romaji"
            class="learned-char"
            @click="speakCharByData(char)"
          >
            <span class="lc-hiragana">{{ char.hiragana }}</span>
            <span class="lc-katakana">{{ char.katakana }}</span>
            <span class="lc-romaji">{{ char.romaji }}</span>
          </div>
        </div>

        <div class="complete-actions">
          <button class="btn btn-secondary" @click="restartLesson">
            🔄 再学一遍
          </button>
          <button class="btn btn-primary writing-btn" @click="goToWritingQuiz">
            ✍️ 书写练习 →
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
import { completeLesson } from '../stores/progress.js'
import { speak } from '../utils/tts.js'

const route = useRoute()
const router = useRouter()

const lessonId = parseInt(route.params.id)
const lesson = computed(() => lessons.find(l => l.id === lessonId))

const currentIndex = ref(0)
const isFlipped = ref(false)
const phase = ref('learn') // 'learn' | 'complete'
const memorized = ref([])
const hardOnes = ref([])

const currentChar = computed(() => lesson.value?.characters[currentIndex.value])

function flipCard() {
  isFlipped.value = !isFlipped.value
}

function speakChar() {
  if (currentChar.value) {
    speak(currentChar.value.hiragana)
  }
}

function speakCharByData(char) {
  speak(char.hiragana)
}

function markMemory(type) {
  const idx = currentIndex.value
  if (type === 'easy') {
    if (!memorized.value.includes(idx)) memorized.value.push(idx)
    hardOnes.value = hardOnes.value.filter(i => i !== idx)
  } else {
    if (!hardOnes.value.includes(idx)) hardOnes.value.push(idx)
    memorized.value = memorized.value.filter(i => i !== idx)
  }
  nextChar()
}

function nextChar() {
  if (currentIndex.value < lesson.value.characters.length - 1) {
    currentIndex.value++
    isFlipped.value = false
  } else {
    finishLesson()
  }
}

function prevChar() {
  if (currentIndex.value > 0) {
    currentIndex.value--
    isFlipped.value = false
  }
}

function jumpTo(i) {
  currentIndex.value = i
  isFlipped.value = false
}

function finishLesson() {
  completeLesson(lessonId)
  phase.value = 'complete'
}

function restartLesson() {
  currentIndex.value = 0
  isFlipped.value = false
  phase.value = 'learn'
  memorized.value = []
  hardOnes.value = []
}

function goToWritingQuiz() {
  router.push(`/japanese/writing-quiz/${lessonId}`)
}

// 进入页面自动播放第一个假名
onMounted(() => {
  setTimeout(() => {
    if (currentChar.value) speak(currentChar.value.hiragana)
  }, 500)
})
</script>

<style scoped>
.lesson-study {
  max-width: 700px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 顶部 */
.study-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  flex-shrink: 0;
  padding: 8px 16px;
  font-size: 14px;
}

.lesson-progress {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lesson-title-small {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
}

.step-dots {
  display: flex;
  gap: 6px;
}

.step-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #e5e7eb;
  transition: all 0.3s;
}

.step-dot.active {
  background: var(--primary);
  transform: scale(1.3);
}

.step-dot.done {
  background: var(--success);
}

.step-counter {
  font-size: 14px;
  font-weight: 700;
  color: var(--primary);
  flex-shrink: 0;
}

/* 翻转卡片 */
.card-container {
  perspective: 1000px;
  cursor: pointer;
  height: 380px;
}

.flip-card {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.flip-card.flipped {
  transform: rotateY(180deg);
}

.card-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 32px;
}

.card-front {
  background: linear-gradient(135deg, #fdf2f8 0%, #f3e8ff 100%);
  border: 2px solid #f9a8d4;
  box-shadow: 0 8px 40px rgba(232, 93, 154, 0.2);
}

.card-back {
  background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
  border: 2px solid #86efac;
  box-shadow: 0 8px 40px rgba(16, 185, 129, 0.2);
  transform: rotateY(180deg);
}

.card-hint {
  font-size: 13px;
  color: #9ca3af;
  position: absolute;
  top: 20px;
}

.char-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.hiragana-big {
  font-size: 120px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
  text-shadow: 0 4px 20px rgba(232, 93, 154, 0.3);
}

.katakana-small {
  font-size: 36px;
  color: var(--secondary);
  font-weight: 600;
}

.speak-btn {
  background: white;
  border: 2px solid var(--primary-light);
  color: var(--primary);
  padding: 10px 24px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.2s;
}

.speak-btn:hover {
  background: var(--primary);
  color: white;
  transform: scale(1.05);
}

/* 背面详情 */
.char-detail {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: white;
  border-radius: 10px;
}

.detail-label {
  font-size: 12px;
  color: #9ca3af;
  width: 50px;
  flex-shrink: 0;
}

.detail-value {
  font-weight: 700;
}

.detail-value.hiragana { font-size: 28px; color: var(--primary); }
.detail-value.katakana { font-size: 28px; color: var(--secondary); }
.detail-value.romaji { font-size: 20px; color: #1f2937; letter-spacing: 2px; }
.detail-value.meaning { font-size: 18px; color: #f59e0b; }

.mnemonic-box {
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 10px;
  padding: 12px 16px;
}

.mnemonic-label {
  font-size: 12px;
  color: #92400e;
  font-weight: 600;
}

.mnemonic-text {
  font-size: 14px;
  color: #78350f;
  margin-top: 4px;
  line-height: 1.5;
}

/* 操作按钮 */
.learn-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.memory-btns {
  display: flex;
  gap: 12px;
}

.memory-btn {
  padding: 12px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.memory-btn.hard {
  background: #fee2e2;
  color: #991b1b;
}

.memory-btn.hard:hover {
  background: #fca5a5;
  transform: translateY(-2px);
}

.memory-btn.easy {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
}

.memory-btn.easy:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.5);
}

/* 假名缩略 */
.chars-overview {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.char-thumb {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  border: 2px solid transparent;
  min-width: 60px;
}

.char-thumb:hover {
  border-color: var(--primary-light);
}

.char-thumb.active {
  border-color: var(--primary);
  background: #fce7f3;
}

.char-thumb.memorized {
  background: #d1fae5;
  border-color: #86efac;
}

.char-thumb.hard {
  background: #fee2e2;
  border-color: #fca5a5;
}

.thumb-char {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary);
}

.thumb-romaji {
  font-size: 11px;
  color: #9ca3af;
}

/* 完成阶段 */
.complete-phase {
  display: flex;
  justify-content: center;
}

.complete-card {
  max-width: 500px;
  width: 100%;
  text-align: center;
  padding: 40px;
}

.complete-icon {
  font-size: 64px;
  margin-bottom: 16px;
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.complete-card h2 {
  font-size: 24px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 8px;
}

.complete-card p {
  color: #6b7280;
  margin-bottom: 24px;
}

.learned-chars {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 32px;
}

.learned-char {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  background: #fce7f3;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s;
}

.learned-char:hover {
  transform: scale(1.1);
}

.lc-hiragana {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary);
}

.lc-katakana {
  font-size: 16px;
  color: var(--secondary);
  font-weight: 600;
}

.lc-romaji {
  font-size: 12px;
  color: #9ca3af;
}

.complete-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.writing-btn {
  background: linear-gradient(135deg, #e0f2fe, #ddd6fe) !important;
  color: #4338ca !important;
  border-color: #c7d2fe !important;
}

.writing-btn:hover {
  background: linear-gradient(135deg, #bfdbfe, #c4b5fd) !important;
}

@media (max-width: 768px) {
  .hiragana-big { font-size: 80px; }
  .card-container { height: 320px; }
}
</style>
