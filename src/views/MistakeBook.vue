<template>
  <div class="mistake-book">
    <!-- 页头 -->
    <div class="page-header">
      <div class="header-left">
        <button class="btn btn-secondary back-btn" @click="$router.push('/japanese/lessons')">
          ← 返回
        </button>
        <div>
          <h1>📒 错题本</h1>
          <p>共 <strong>{{ mistakeList.length }}</strong> 个需要加强的假名</p>
        </div>
      </div>
      <div class="header-actions">
        <button
          v-if="mistakeList.length > 0"
          class="btn btn-primary practice-btn"
          @click="startPractice"
        >
          ✍️ 专项练习
        </button>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="mistakeList.length === 0" class="empty-state card">
      <div class="empty-icon">🎉</div>
      <h2>错题本是空的！</h2>
      <p>你还没有答错过任何题目，或者已经全部掌握了。</p>
      <button class="btn btn-primary" @click="$router.push('/japanese/lessons')">
        去练习书写 →
      </button>
    </div>

    <!-- 错题列表 -->
    <div v-else class="mistake-content">
      <!-- 筛选/排序 -->
      <div class="filter-bar card">
        <div class="filter-group">
          <span class="filter-label">排序：</span>
          <button
            v-for="opt in sortOptions"
            :key="opt.value"
            class="filter-btn"
            :class="{ active: sortBy === opt.value }"
            @click="sortBy = opt.value"
          >{{ opt.label }}</button>
        </div>
        <div class="filter-group">
          <span class="filter-label">筛选：</span>
          <button
            v-for="opt in typeOptions"
            :key="opt.value"
            class="filter-btn"
            :class="{ active: filterType === opt.value }"
            @click="filterType = opt.value"
          >{{ opt.label }}</button>
        </div>
        <button class="clear-all-btn" @click="confirmClearAll = true">
          🗑️ 清空错题本
        </button>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-row">
        <div class="stat-card card">
          <div class="stat-num">{{ mistakeList.length }}</div>
          <div class="stat-label">错题总数</div>
        </div>
        <div class="stat-card card">
          <div class="stat-num">{{ totalWrongCount }}</div>
          <div class="stat-label">累计答错次数</div>
        </div>
        <div class="stat-card card">
          <div class="stat-num">{{ masteredCount }}</div>
          <div class="stat-label">已掌握（答对≥3次）</div>
        </div>
      </div>

      <!-- 错题卡片列表 -->
      <div class="mistake-grid">
        <div
          v-for="item in filteredList"
          :key="item.char.romaji"
          class="mistake-card card"
          :class="{ mastered: isMastered(item) }"
        >
          <!-- 假名展示 -->
          <div class="mc-char-area" @click="speakChar(item.char)">
            <div class="mc-hiragana">{{ item.char.hiragana }}</div>
            <div class="mc-katakana">{{ item.char.katakana }}</div>
            <div class="mc-romaji">{{ item.char.romaji }}</div>
            <div class="mc-speak">🔊</div>
          </div>

          <!-- 统计信息 -->
          <div class="mc-stats">
            <div class="mc-stat wrong">
              <span class="mc-stat-num">{{ item.wrongCount }}</span>
              <span class="mc-stat-label">答错</span>
            </div>
            <div class="mc-stat correct">
              <span class="mc-stat-num">{{ item.correctCount }}</span>
              <span class="mc-stat-label">答对</span>
            </div>
          </div>

          <!-- 掌握状态 -->
          <div v-if="isMastered(item)" class="mastered-badge">✓ 已掌握</div>

          <!-- 题型标签 -->
          <div class="mc-types">
            <span
              v-for="t in item.quizTypes"
              :key="t"
              class="type-tag"
              :class="typeTagClass(t)"
            >{{ typeLabel(t) }}</span>
          </div>

          <!-- 最近错误答案 -->
          <div v-if="item.recentWrongAnswers?.length" class="mc-wrong-answers">
            <span class="wa-label">最近写错：</span>
            <span
              v-for="(wa, i) in item.recentWrongAnswers.slice(0, 3)"
              :key="i"
              class="wa-item"
            >「{{ wa.answer || '（空）' }}」</span>
          </div>

          <!-- 记忆口诀 -->
          <div v-if="item.char.mnemonic" class="mc-mnemonic">
            💡 {{ item.char.mnemonic }}
          </div>

          <!-- 操作按钮 -->
          <div class="mc-actions">
            <button
              class="mc-btn practice"
              @click="practiceOne(item)"
              title="单独练习这个假名"
            >✍️ 练习</button>
            <button
              class="mc-btn remove"
              @click="removeMistakeItem(item.char.romaji)"
              title="从错题本移除"
            >✕ 移除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 专项练习模态框 -->
    <div v-if="practiceMode" class="practice-modal-overlay" @click.self="exitPractice">
      <div class="practice-modal">
        <div class="pm-header">
          <h3>✍️ 错题专项练习</h3>
          <span class="pm-progress">{{ practiceQ + 1 }} / {{ practiceQuestions.length }}</span>
          <button class="pm-close" @click="exitPractice">✕</button>
        </div>

        <div v-if="practiceQ < practiceQuestions.length" class="pm-body">
          <!-- 题目 -->
          <div class="pm-question">
            <div class="pm-type-badge">{{ typeLabel(practiceQuestions[practiceQ].type) }}</div>
            <div v-if="practiceQuestions[practiceQ].type === 'write-hiragana'" class="pm-prompt">
              <div class="pm-romaji">{{ practiceQuestions[practiceQ].char.romaji }}</div>
              <div class="pm-hint">{{ practiceQuestions[practiceQ].char.meaning }}</div>
            </div>
            <div v-else-if="practiceQuestions[practiceQ].type === 'write-katakana'" class="pm-prompt">
              <div class="pm-kana">{{ practiceQuestions[practiceQ].char.hiragana }}</div>
              <div class="pm-hint">{{ practiceQuestions[practiceQ].char.romaji }}</div>
            </div>
            <div v-else class="pm-prompt">
              <div class="pm-kana">{{ practiceQuestions[practiceQ].char.hiragana }}</div>
            </div>
            <p class="pm-ask">
              <span v-if="practiceQuestions[practiceQ].type === 'write-hiragana'">请输入平假名</span>
              <span v-else-if="practiceQuestions[practiceQ].type === 'write-katakana'">请输入片假名</span>
              <span v-else>请输入罗马音</span>
            </p>
          </div>

          <!-- 输入 -->
          <div v-if="!practiceAnswered" class="pm-input-area">
            <input
              ref="practiceInputRef"
              v-model="practiceInput"
              class="pm-input"
              @keydown.enter="submitPractice"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              :placeholder="practiceQuestions[practiceQ].type === 'write-romaji' ? '输入罗马音' : '输入假名'"
            />
            <button
              class="btn btn-primary pm-submit"
              :disabled="!practiceInput.trim()"
              @click="submitPractice"
            >确认 →</button>
          </div>

          <!-- 反馈 -->
          <div v-if="practiceAnswered" class="pm-feedback" :class="practiceCorrect ? 'pm-correct' : 'pm-wrong'">
            <div class="pm-feedback-icon">{{ practiceCorrect ? '🎉' : '😅' }}</div>
            <div class="pm-feedback-text">
              <strong>{{ practiceCorrect ? '正确！' : '答错了' }}</strong>
              <span v-if="!practiceCorrect">正确答案：<strong>{{ practiceQuestions[practiceQ].answer }}</strong></span>
              <span>{{ practiceQuestions[practiceQ].char.hiragana }} ↔ {{ practiceQuestions[practiceQ].char.katakana }} ↔ {{ practiceQuestions[practiceQ].char.romaji }}</span>
            </div>
            <button class="btn btn-primary" @click="nextPractice">
              {{ practiceQ < practiceQuestions.length - 1 ? '下一题 →' : '完成练习 ✓' }}
            </button>
          </div>
        </div>

        <!-- 练习完成 -->
        <div v-else class="pm-done">
          <div class="pm-done-icon">🏆</div>
          <h3>练习完成！</h3>
          <p>{{ practiceCorrectCount }} / {{ practiceQuestions.length }} 题正确</p>
          <div class="pm-done-actions">
            <button class="btn btn-secondary" @click="restartPractice">🔄 再练一遍</button>
            <button class="btn btn-primary" @click="exitPractice">完成</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 清空确认弹窗 -->
    <div v-if="confirmClearAll" class="modal-overlay" @click.self="confirmClearAll = false">
      <div class="modal">
        <h3>⚠️ 确认清空</h3>
        <p>清空后所有错题记录将删除，确定要继续吗？</p>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="confirmClearAll = false">取消</button>
          <button class="btn btn-danger" @click="doClearAll">确认清空</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { progress, getMistakeList, removeMistake, addMistake, markMistakeCorrect } from '../stores/progress.js'
import { speak } from '../utils/tts.js'

const router = useRouter()

// 排序和筛选
const sortBy = ref('wrongCount') // 'wrongCount' | 'recent' | 'alpha'
const filterType = ref('all')    // 'all' | 'write-hiragana' | 'write-katakana' | 'write-romaji'
const confirmClearAll = ref(false)

const sortOptions = [
  { value: 'wrongCount', label: '错误次数' },
  { value: 'recent', label: '最近出错' },
  { value: 'alpha', label: '按假名' },
]

const typeOptions = [
  { value: 'all', label: '全部' },
  { value: 'write-hiragana', label: '平假名' },
  { value: 'write-katakana', label: '片假名' },
  { value: 'write-romaji', label: '罗马音' },
]

// 错题列表（响应式）
const mistakeList = computed(() => getMistakeList())

const filteredList = computed(() => {
  let list = [...mistakeList.value]

  // 筛选题型
  if (filterType.value !== 'all') {
    list = list.filter(item => item.quizTypes?.includes(filterType.value))
  }

  // 排序
  if (sortBy.value === 'wrongCount') {
    list.sort((a, b) => b.wrongCount - a.wrongCount)
  } else if (sortBy.value === 'recent') {
    list.sort((a, b) => {
      const da = a.lastWrongDate || ''
      const db = b.lastWrongDate || ''
      return db.localeCompare(da)
    })
  } else if (sortBy.value === 'alpha') {
    list.sort((a, b) => a.char.romaji.localeCompare(b.char.romaji))
  }

  return list
})

const totalWrongCount = computed(() =>
  mistakeList.value.reduce((sum, item) => sum + item.wrongCount, 0)
)

const masteredCount = computed(() =>
  mistakeList.value.filter(item => isMastered(item)).length
)

function isMastered(item) {
  return item.correctCount >= 3
}

function typeLabel(type) {
  if (type === 'write-hiragana') return '写平假名'
  if (type === 'write-katakana') return '写片假名'
  if (type === 'write-romaji') return '写罗马音'
  return type
}

function typeTagClass(type) {
  if (type === 'write-hiragana') return 'tag-hiragana'
  if (type === 'write-katakana') return 'tag-katakana'
  return 'tag-romaji'
}

function speakChar(char) {
  speak(char.hiragana)
}

function removeMistakeItem(romaji) {
  removeMistake(romaji)
}

function doClearAll() {
  if (progress.mistakes) {
    progress.mistakes = {}
  }
  confirmClearAll.value = false
}

// ===== 专项练习 =====
const practiceMode = ref(false)
const practiceQuestions = ref([])
const practiceQ = ref(0)
const practiceInput = ref('')
const practiceAnswered = ref(false)
const practiceCorrect = ref(false)
const practiceCorrectCount = ref(0)
const practiceInputRef = ref(null)

function generatePracticeQuestions(items) {
  const questions = []
  items.forEach(item => {
    const types = item.quizTypes?.length ? item.quizTypes : ['write-hiragana']
    types.forEach(type => {
      let answer
      if (type === 'write-hiragana') answer = item.char.hiragana
      else if (type === 'write-katakana') answer = item.char.katakana
      else answer = item.char.romaji
      questions.push({ type, char: item.char, answer })
    })
  })
  return questions.sort(() => Math.random() - 0.5)
}

function startPractice() {
  practiceQuestions.value = generatePracticeQuestions(filteredList.value)
  practiceQ.value = 0
  practiceInput.value = ''
  practiceAnswered.value = false
  practiceCorrect.value = false
  practiceCorrectCount.value = 0
  practiceMode.value = true
  nextTick(() => practiceInputRef.value?.focus())
}

function practiceOne(item) {
  practiceQuestions.value = generatePracticeQuestions([item])
  practiceQ.value = 0
  practiceInput.value = ''
  practiceAnswered.value = false
  practiceCorrect.value = false
  practiceCorrectCount.value = 0
  practiceMode.value = true
  nextTick(() => practiceInputRef.value?.focus())
}

function submitPractice() {
  if (!practiceInput.value.trim() || practiceAnswered.value) return
  const input = practiceInput.value.trim()
  const q = practiceQuestions.value[practiceQ.value]

  if (q.type === 'write-romaji') {
    practiceCorrect.value = input.toLowerCase() === q.answer.toLowerCase()
  } else {
    practiceCorrect.value = input === q.answer
  }

  practiceAnswered.value = true

  if (practiceCorrect.value) {
    practiceCorrectCount.value++
    markMistakeCorrect(q.char.romaji)
  } else {
    addMistake(q.char, q.type, input)
  }

  speak(q.char.hiragana)
}

function nextPractice() {
  if (practiceQ.value < practiceQuestions.value.length - 1) {
    practiceQ.value++
    practiceInput.value = ''
    practiceAnswered.value = false
    practiceCorrect.value = false
    nextTick(() => practiceInputRef.value?.focus())
  } else {
    practiceQ.value = practiceQuestions.value.length // 触发完成状态
  }
}

function restartPractice() {
  practiceQuestions.value = generatePracticeQuestions(filteredList.value)
  practiceQ.value = 0
  practiceInput.value = ''
  practiceAnswered.value = false
  practiceCorrect.value = false
  practiceCorrectCount.value = 0
  nextTick(() => practiceInputRef.value?.focus())
}

function exitPractice() {
  practiceMode.value = false
}
</script>

<style scoped>
.mistake-book {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 页头 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  flex-shrink: 0;
  padding: 8px 16px;
  font-size: 14px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 4px;
}

.page-header p {
  font-size: 14px;
  color: #6b7280;
}

.practice-btn {
  padding: 10px 24px;
  font-size: 15px;
  font-weight: 700;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 40px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h2 {
  font-size: 22px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 8px;
}

.empty-state p {
  color: #6b7280;
  margin-bottom: 24px;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px 20px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 13px;
  color: #9ca3af;
  white-space: nowrap;
}

.filter-btn {
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.2s;
}

.filter-btn:hover {
  background: #e5e7eb;
}

.filter-btn.active {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  border-color: transparent;
}

.clear-all-btn {
  margin-left: auto;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  background: #fee2e2;
  border: 1px solid #fca5a5;
  border-radius: 20px;
  cursor: pointer;
  color: #991b1b;
  transition: all 0.2s;
}

.clear-all-btn:hover {
  background: #fecaca;
}

/* 统计行 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.stat-card {
  text-align: center;
  padding: 16px;
}

.stat-num {
  font-size: 32px;
  font-weight: 800;
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #9ca3af;
}

/* 错题网格 */
.mistake-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.mistake-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
}

.mistake-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
}

.mistake-card.mastered {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  border: 1px solid #86efac;
}

/* 假名展示区 */
.mc-char-area {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 12px;
  background: #fdf2f8;
  border-radius: 12px;
  transition: background 0.2s;
}

.mc-char-area:hover {
  background: #fce7f3;
}

.mc-hiragana {
  font-size: 48px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
}

.mc-katakana {
  font-size: 20px;
  font-weight: 600;
  color: var(--secondary);
}

.mc-romaji {
  font-size: 14px;
  color: #6b7280;
  font-weight: 600;
}

.mc-speak {
  margin-left: auto;
  font-size: 20px;
}

/* 统计 */
.mc-stats {
  display: flex;
  gap: 12px;
}

.mc-stat {
  flex: 1;
  text-align: center;
  padding: 8px;
  border-radius: 8px;
}

.mc-stat.wrong {
  background: #fee2e2;
}

.mc-stat.correct {
  background: #d1fae5;
}

.mc-stat-num {
  display: block;
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
}

.mc-stat.wrong .mc-stat-num { color: #ef4444; }
.mc-stat.correct .mc-stat-num { color: #10b981; }

.mc-stat-label {
  font-size: 11px;
  color: #9ca3af;
}

/* 掌握徽章 */
.mastered-badge {
  display: inline-block;
  background: #d1fae5;
  color: #065f46;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
  text-align: center;
}

/* 题型标签 */
.mc-types {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.type-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 10px;
}

.tag-hiragana { background: #fce7f3; color: #be185d; }
.tag-katakana { background: #e0f2fe; color: #0369a1; }
.tag-romaji { background: #f3e8ff; color: #7c3aed; }

/* 最近错误答案 */
.mc-wrong-answers {
  font-size: 12px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.wa-label {
  color: #9ca3af;
}

.wa-item {
  color: #ef4444;
  font-weight: 600;
}

/* 记忆口诀 */
.mc-mnemonic {
  font-size: 12px;
  color: #78350f;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 8px;
  padding: 8px 10px;
  font-style: italic;
  line-height: 1.4;
}

/* 操作按钮 */
.mc-actions {
  display: flex;
  gap: 8px;
}

.mc-btn {
  flex: 1;
  padding: 7px 0;
  font-size: 12px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.mc-btn.practice {
  background: linear-gradient(135deg, #e0f2fe, #ddd6fe);
  color: #4338ca;
}

.mc-btn.practice:hover {
  background: linear-gradient(135deg, #bfdbfe, #c4b5fd);
}

.mc-btn.remove {
  background: #fee2e2;
  color: #991b1b;
}

.mc-btn.remove:hover {
  background: #fecaca;
}

/* 专项练习模态框 */
.practice-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.practice-modal {
  background: white;
  border-radius: 24px;
  width: 100%;
  max-width: 500px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}

.pm-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #fdf2f8, #f3e8ff);
  border-bottom: 1px solid #f3e8ff;
}

.pm-header h3 {
  flex: 1;
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}

.pm-progress {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary);
}

.pm-close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #9ca3af;
  padding: 4px;
  line-height: 1;
}

.pm-close:hover {
  color: #374151;
}

.pm-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.pm-question {
  text-align: center;
}

.pm-type-badge {
  display: inline-block;
  background: linear-gradient(135deg, #e0f2fe, #ddd6fe);
  color: #4338ca;
  padding: 5px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 16px;
}

.pm-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.pm-romaji {
  font-size: 56px;
  font-weight: 800;
  color: #1f2937;
  letter-spacing: 4px;
  line-height: 1;
}

.pm-kana {
  font-size: 72px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
}

.pm-hint {
  font-size: 16px;
  color: #9ca3af;
}

.pm-ask {
  font-size: 14px;
  color: #6b7280;
  margin-top: 8px;
}

.pm-input-area {
  display: flex;
  gap: 12px;
}

.pm-input {
  flex: 1;
  padding: 14px 16px;
  font-size: 24px;
  font-weight: 700;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  outline: none;
  text-align: center;
  letter-spacing: 3px;
  transition: border-color 0.2s;
}

.pm-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(232, 93, 154, 0.15);
}

.pm-submit {
  padding: 14px 20px;
  font-size: 15px;
  border-radius: 12px;
  white-space: nowrap;
}

.pm-feedback {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 12px;
  flex-wrap: wrap;
}

.pm-correct {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  border: 2px solid #10b981;
}

.pm-wrong {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  border: 2px solid #ef4444;
}

.pm-feedback-icon {
  font-size: 28px;
}

.pm-feedback-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 13px;
}

.pm-feedback-text strong {
  font-size: 15px;
}

.pm-done {
  padding: 40px 24px;
  text-align: center;
}

.pm-done-icon {
  font-size: 56px;
  margin-bottom: 12px;
}

.pm-done h3 {
  font-size: 22px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 8px;
}

.pm-done p {
  color: #6b7280;
  margin-bottom: 24px;
  font-size: 16px;
}

.pm-done-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 20px;
  padding: 32px;
  max-width: 400px;
  width: 90%;
  text-align: center;
}

.modal h3 {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 12px;
}

.modal p {
  color: #6b7280;
  margin-bottom: 24px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

@media (max-width: 768px) {
  .stats-row { grid-template-columns: repeat(3, 1fr); }
  .mistake-grid { grid-template-columns: 1fr; }
  .filter-bar { flex-direction: column; align-items: flex-start; }
  .pm-romaji { font-size: 40px; }
  .pm-kana { font-size: 56px; }
}
</style>
