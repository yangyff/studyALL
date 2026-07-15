<template>
  <div class="overview-page">
    <div class="page-header">
      <h1>📋 五十音总览</h1>
      <p>点击任意假名可听发音，支持平假名/片假名切换</p>
    </div>

    <!-- 切换模式 -->
    <div class="mode-tabs">
      <button
        class="mode-tab"
        :class="{ active: displayMode === 'both' }"
        @click="displayMode = 'both'"
      >平假名 + 片假名</button>
      <button
        class="mode-tab"
        :class="{ active: displayMode === 'hiragana' }"
        @click="displayMode = 'hiragana'"
      >仅平假名</button>
      <button
        class="mode-tab"
        :class="{ active: displayMode === 'katakana' }"
        @click="displayMode = 'katakana'"
      >仅片假名</button>
      <button
        class="mode-tab"
        :class="{ active: displayMode === 'romaji' }"
        @click="displayMode = 'romaji'"
      >显示罗马音</button>
    </div>

    <!-- 五十音表 -->
    <div class="kana-table-wrapper card">
      <!-- 列标题 -->
      <div class="table-header">
        <div class="header-cell corner">行 \ 段</div>
        <div class="header-cell" v-for="col in colLabels" :key="col">{{ col }}</div>
      </div>

      <!-- 每行 -->
      <div
        v-for="(row, rowIdx) in tableData"
        :key="rowIdx"
        class="table-row"
      >
        <div class="row-label">{{ rowNames[rowIdx] }}</div>
        <div
          v-for="(cell, colIdx) in row"
          :key="colIdx"
          class="kana-cell"
          :class="{
            empty: !cell,
            learned: cell && isLearned(cell),
            active: cell && activeChar?.romaji === cell.romaji
          }"
          @click="cell && selectChar(cell)"
        >
          <template v-if="cell">
            <span v-if="displayMode === 'hiragana'" class="kana-main hiragana">{{ cell.hiragana }}</span>
            <span v-else-if="displayMode === 'katakana'" class="kana-main katakana">{{ cell.katakana }}</span>
            <span v-else-if="displayMode === 'romaji'" class="kana-main romaji-only">{{ cell.romaji }}</span>
            <template v-else>
              <span class="kana-main hiragana">{{ cell.hiragana }}</span>
              <span class="kana-sub katakana">{{ cell.katakana }}</span>
            </template>
            <span class="kana-romaji">{{ cell.romaji }}</span>
          </template>
        </div>
      </div>
    </div>

    <!-- 选中假名详情 -->
    <transition name="slide-up">
      <div v-if="activeChar" class="char-detail-panel card">
        <button class="close-btn" @click="activeChar = null">✕</button>
        <div class="detail-content">
          <div class="detail-chars">
            <div class="detail-char-box hiragana-box">
              <span class="dc-label">平假名</span>
              <span class="dc-char">{{ activeChar.hiragana }}</span>
            </div>
            <div class="detail-char-box katakana-box">
              <span class="dc-label">片假名</span>
              <span class="dc-char katakana">{{ activeChar.katakana }}</span>
            </div>
          </div>
          <div class="detail-info">
            <div class="di-romaji">{{ activeChar.romaji }}</div>
            <button class="speak-btn-lg" @click="speakActive">
              🔊 播放发音
            </button>
          </div>
        </div>
        <!-- 找到对应课程 -->
        <div v-if="charLesson" class="char-lesson-link">
          <span>📚 在 <strong>{{ charLesson.title }}</strong> 中学习</span>
          <router-link :to="`/japanese/lesson/${charLesson.id}`" class="btn btn-primary" style="padding:8px 16px;font-size:13px">
            去学习
          </router-link>
        </div>
      </div>
    </transition>

    <!-- 浊音/半浊音表 -->
    <div class="dakuten-section">
      <h2 class="section-title">🔤 浊音 & 半浊音</h2>
      <div class="dakuten-grid">
        <div
          v-for="char in dakutenChars"
          :key="char.romaji"
          class="dakuten-cell"
          @click="selectChar(char)"
        >
          <span class="kana-main hiragana">{{ char.hiragana }}</span>
          <span class="kana-sub katakana">{{ char.katakana }}</span>
          <span class="kana-romaji">{{ char.romaji }}</span>
        </div>
      </div>
    </div>

    <!-- 学习进度统计 -->
    <div class="progress-overview card">
      <h2 class="section-title" style="margin-bottom:16px">📊 学习进度</h2>
      <div class="progress-rows">
        <div v-for="lesson in lessons" :key="lesson.id" class="progress-row">
          <span class="pr-name">{{ lesson.title }}</span>
          <div class="pr-chars">
            <span
              v-for="char in lesson.characters"
              :key="char.romaji"
              class="pr-char"
              :class="{ learned: isLessonCompleted(lesson.id) }"
            >{{ char.hiragana }}</span>
          </div>
          <span class="pr-status">
            <span v-if="isLessonCompleted(lesson.id)" class="badge badge-success">✓ 已学</span>
            <span v-else class="badge badge-primary">未学</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { hiraganaTable, rowNames, lessons } from '../data/hiragana.js'
import { isLessonCompleted } from '../stores/progress.js'
import { speak } from '../utils/tts.js'

const displayMode = ref('both')
const activeChar = ref(null)

const colLabels = ['あ段', 'い段', 'う段', 'え段', 'お段']

// 将不规则行（や行、わ行）补全为5列
const tableData = computed(() => {
  return hiraganaTable.map(row => {
    if (row.length === 3) {
      // や行：や、ゆ、よ → 填充到5列
      return [row[0], null, row[1], null, row[2]]
    }
    if (row.length < 5) {
      // わ行：わ、を、ん → 填充
      const padded = [...row]
      while (padded.length < 5) padded.push(null)
      return padded
    }
    return row
  })
})

// 浊音/半浊音
const dakutenChars = [
  { hiragana: 'が', katakana: 'ガ', romaji: 'ga' },
  { hiragana: 'ぎ', katakana: 'ギ', romaji: 'gi' },
  { hiragana: 'ぐ', katakana: 'グ', romaji: 'gu' },
  { hiragana: 'げ', katakana: 'ゲ', romaji: 'ge' },
  { hiragana: 'ご', katakana: 'ゴ', romaji: 'go' },
  { hiragana: 'ざ', katakana: 'ザ', romaji: 'za' },
  { hiragana: 'じ', katakana: 'ジ', romaji: 'ji' },
  { hiragana: 'ず', katakana: 'ズ', romaji: 'zu' },
  { hiragana: 'ぜ', katakana: 'ゼ', romaji: 'ze' },
  { hiragana: 'ぞ', katakana: 'ゾ', romaji: 'zo' },
  { hiragana: 'だ', katakana: 'ダ', romaji: 'da' },
  { hiragana: 'ぢ', katakana: 'ヂ', romaji: 'di' },
  { hiragana: 'づ', katakana: 'ヅ', romaji: 'du' },
  { hiragana: 'で', katakana: 'デ', romaji: 'de' },
  { hiragana: 'ど', katakana: 'ド', romaji: 'do' },
  { hiragana: 'ば', katakana: 'バ', romaji: 'ba' },
  { hiragana: 'び', katakana: 'ビ', romaji: 'bi' },
  { hiragana: 'ぶ', katakana: 'ブ', romaji: 'bu' },
  { hiragana: 'べ', katakana: 'ベ', romaji: 'be' },
  { hiragana: 'ぼ', katakana: 'ボ', romaji: 'bo' },
  { hiragana: 'ぱ', katakana: 'パ', romaji: 'pa' },
  { hiragana: 'ぴ', katakana: 'ピ', romaji: 'pi' },
  { hiragana: 'ぷ', katakana: 'プ', romaji: 'pu' },
  { hiragana: 'ぺ', katakana: 'ペ', romaji: 'pe' },
  { hiragana: 'ぽ', katakana: 'ポ', romaji: 'po' },
]

function selectChar(char) {
  activeChar.value = char
  speak(char.hiragana)
}

function speakActive() {
  if (activeChar.value) speak(activeChar.value.hiragana)
}

function isLearned(char) {
  // 检查该假名是否在已完成的课程中
  for (const lesson of lessons) {
    if (isLessonCompleted(lesson.id)) {
      if (lesson.characters.some(c => c.romaji === char.romaji)) return true
    }
  }
  return false
}

const charLesson = computed(() => {
  if (!activeChar.value) return null
  return lessons.find(l => l.characters.some(c => c.romaji === activeChar.value.romaji))
})
</script>

<style scoped>
.overview-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header h1 {
  font-size: 28px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 8px;
}

.page-header p {
  color: #6b7280;
  font-size: 15px;
}

/* 模式切换 */
.mode-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.mode-tab {
  padding: 8px 20px;
  border-radius: 20px;
  border: 2px solid #e5e7eb;
  background: white;
  color: #6b7280;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-tab:hover {
  border-color: var(--primary-light);
  color: var(--primary);
}

.mode-tab.active {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  border-color: transparent;
  color: white;
}

/* 五十音表 */
.kana-table-wrapper {
  overflow-x: auto;
  padding: 20px;
}

.table-header {
  display: grid;
  grid-template-columns: 80px repeat(5, 1fr);
  gap: 6px;
  margin-bottom: 6px;
}

.header-cell {
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  color: #9ca3af;
  padding: 8px;
}

.corner {
  color: #d1d5db;
}

.table-row {
  display: grid;
  grid-template-columns: 80px repeat(5, 1fr);
  gap: 6px;
  margin-bottom: 6px;
}

.row-label {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #6b7280;
  background: #f9fafb;
  border-radius: 10px;
  padding: 8px;
}

.kana-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 10px 6px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  border: 2px solid #f3f4f6;
  min-height: 72px;
}

.kana-cell:hover:not(.empty) {
  border-color: var(--primary-light);
  background: #fdf2f8;
  transform: scale(1.05);
}

.kana-cell.empty {
  background: #f9fafb;
  border-color: transparent;
  cursor: default;
}

.kana-cell.learned {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  border-color: #86efac;
}

.kana-cell.active {
  border-color: var(--primary);
  background: #fce7f3;
  transform: scale(1.08);
  box-shadow: 0 4px 15px rgba(232, 93, 154, 0.3);
}

.kana-main {
  font-weight: 700;
  line-height: 1;
}

.kana-main.hiragana {
  font-size: 24px;
  color: var(--primary);
}

.kana-main.katakana {
  font-size: 24px;
  color: var(--secondary);
}

.kana-main.romaji-only {
  font-size: 16px;
  color: #1f2937;
  letter-spacing: 1px;
}

.kana-sub {
  font-size: 14px;
  color: var(--secondary);
  font-weight: 600;
}

.kana-romaji {
  font-size: 11px;
  color: #9ca3af;
  margin-top: 2px;
}

/* 详情面板 */
.char-detail-panel {
  position: relative;
  padding: 24px;
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  background: #f3f4f6;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  color: #6b7280;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e5e7eb;
}

.detail-content {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.detail-chars {
  display: flex;
  gap: 16px;
}

.detail-char-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px 24px;
  border-radius: 16px;
}

.hiragana-box {
  background: #fce7f3;
}

.katakana-box {
  background: #ede9fe;
}

.dc-label {
  font-size: 11px;
  color: #9ca3af;
}

.dc-char {
  font-size: 56px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
}

.dc-char.katakana {
  color: var(--secondary);
}

.detail-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.di-romaji {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  letter-spacing: 4px;
}

.speak-btn-lg {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  border: none;
  padding: 12px 28px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.speak-btn-lg:hover {
  transform: scale(1.05);
}

.char-lesson-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
  font-size: 14px;
  color: #6b7280;
}

/* 动画 */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* 浊音 */
.dakuten-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dakuten-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 14px;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid #f3f4f6;
  min-width: 60px;
}

.dakuten-cell:hover {
  border-color: var(--primary-light);
  background: #fdf2f8;
  transform: scale(1.05);
}

/* 进度总览 */
.progress-rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.progress-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.pr-name {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  width: 120px;
  flex-shrink: 0;
}

.pr-chars {
  display: flex;
  gap: 6px;
  flex: 1;
}

.pr-char {
  font-size: 20px;
  font-weight: 700;
  color: #d1d5db;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: #f9fafb;
  transition: all 0.3s;
}

.pr-char.learned {
  color: var(--primary);
  background: #fce7f3;
}

.pr-status {
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .kana-main.hiragana,
  .kana-main.katakana { font-size: 18px; }
  .kana-cell { min-height: 56px; padding: 6px 4px; }
  .table-header,
  .table-row { grid-template-columns: 60px repeat(5, 1fr); gap: 4px; }
  .row-label { font-size: 11px; }
}
</style>
