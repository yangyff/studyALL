<template>
  <div class="tracing-page">
    <!-- 顶部工具栏 -->
    <div class="toolbar card">
      <div class="toolbar-left">
        <button class="btn btn-secondary back-btn" @click="$router.push('/japanese')">
          ← 返回
        </button>
        <h1 class="page-title">✍️ 假名临摹练习</h1>
      </div>

      <!-- 分组选择 -->
      <div class="toolbar-center">
        <div class="tab-group">
          <button
            v-for="g in groups"
            :key="g.key"
            class="tab-btn"
            :class="{ active: activeGroup === g.key }"
            @click="selectGroup(g.key)"
          >
            {{ g.label }}
          </button>
        </div>
      </div>

      <!-- 字形切换 -->
      <div class="toolbar-right">
        <div class="script-toggle">
          <button
            class="script-btn"
            :class="{ active: scriptMode === 'hiragana' }"
            @click="scriptMode = 'hiragana'"
          >平假名</button>
          <button
            class="script-btn"
            :class="{ active: scriptMode === 'katakana' }"
            @click="scriptMode = 'katakana'"
          >片假名</button>
        </div>
      </div>
    </div>

    <!-- 行筛选 -->
    <div class="row-filter card">
      <span class="filter-label">选择行：</span>
      <div class="filter-chips">
        <button
          class="chip"
          :class="{ active: selectedRow === null }"
          @click="selectedRow = null"
        >全部</button>
        <button
          v-for="row in currentRows"
          :key="row"
          class="chip"
          :class="{ active: selectedRow === row }"
          @click="selectedRow = row"
        >{{ row }}</button>
      </div>
    </div>

    <!-- 主体：假名列表 + 米字格 -->
    <div class="main-layout">
      <!-- 左侧：假名选择列表 -->
      <div class="kana-list card">
        <div class="list-header">
          <span class="list-title">{{ currentGroupLabel }}</span>
          <span class="list-count">{{ filteredKana.length }} 个</span>
        </div>
        <div class="kana-grid">
          <button
            v-for="(k, i) in filteredKana"
            :key="i"
            class="kana-item"
            :class="{ active: selectedIndex === i }"
            @click="selectKana(i)"
          >
            <span class="ki-char">{{ scriptMode === 'hiragana' ? k.hiragana : k.katakana }}</span>
            <span class="ki-romaji">{{ k.romaji }}</span>
          </button>
        </div>
      </div>

      <!-- 右侧：米字格临摹区 -->
      <div class="tracing-area">
        <div v-if="selectedKana" class="tracing-card card">
          <!-- 字符信息 -->
          <div class="char-info-bar">
            <div class="char-display">
              <span class="char-main" :class="scriptMode === 'hiragana' ? 'hira' : 'kata'">
                {{ scriptMode === 'hiragana' ? selectedKana.hiragana : selectedKana.katakana }}
              </span>
              <div class="char-meta">
                <span class="char-romaji">{{ selectedKana.romaji }}</span>
                <span class="char-row-tag">{{ selectedKana.row }}</span>
              </div>
            </div>
            <div class="char-actions">
              <button class="action-btn" @click="playSound" title="播放发音">
                🔊
              </button>
              <button class="action-btn" @click="toggleGuide" :class="{ active: showGuide }" title="显示/隐藏参考字">
                {{ showGuide ? '👁' : '👁‍🗨' }}
              </button>
              <button class="action-btn navigate-btn" @click="prevKana" :disabled="selectedIndex === 0" title="上一个">
                ‹
              </button>
              <button class="action-btn navigate-btn" @click="nextKana" :disabled="selectedIndex === filteredKana.length - 1" title="下一个">
                ›
              </button>
            </div>
          </div>

          <!-- 米字格区域 -->
          <div class="grid-section">
            <div class="grid-label">
              <span>练习格（可书写临摹）</span>
              <div class="grid-controls">
                <label class="control-item">
                  <span>笔画粗细</span>
                  <input type="range" v-model.number="brushSize" min="2" max="16" step="1" />
                  <span>{{ brushSize }}px</span>
                </label>
                <label class="control-item">
                  <span>笔画颜色</span>
                  <div class="color-options">
                    <button
                      v-for="c in brushColors"
                      :key="c"
                      class="color-dot"
                      :style="{ background: c, outline: brushColor === c ? '2px solid #7c3aed' : 'none' }"
                      @click="brushColor = c"
                    ></button>
                  </div>
                </label>
              </div>
            </div>

            <!-- 米字格画布区（3×4 格子） -->
            <div class="canvases-row">
              <div
                v-for="(cell, ci) in cells"
                :key="ci"
                class="canvas-cell"
              >
                <div class="cell-index">{{ ci + 1 }}</div>
                <div class="canvas-wrapper" :ref="el => setCellRef(el, ci)">
                  <!-- SVG 米字格背景 -->
                  <svg
                    class="grid-svg"
                    :width="CELL_SIZE"
                    :height="CELL_SIZE"
                    viewBox="0 0 120 120"
                  >
                    <!-- 外框 -->
                    <rect x="1" y="1" width="118" height="118" fill="white" stroke="#d1d5db" stroke-width="1.5"/>
                    <!-- 横中线 -->
                    <line x1="1" y1="60" x2="119" y2="60" stroke="#f9a8d4" stroke-width="1" stroke-dasharray="4,3"/>
                    <!-- 竖中线 -->
                    <line x1="60" y1="1" x2="60" y2="119" stroke="#f9a8d4" stroke-width="1" stroke-dasharray="4,3"/>
                    <!-- 左上右下斜线 -->
                    <line x1="1" y1="1" x2="119" y2="119" stroke="#e9d5ff" stroke-width="0.8" stroke-dasharray="4,4"/>
                    <!-- 右上左下斜线 -->
                    <line x1="119" y1="1" x2="1" y2="119" stroke="#e9d5ff" stroke-width="0.8" stroke-dasharray="4,4"/>
                    <!-- 参考字（半透明） -->
                    <text
                      v-if="showGuide"
                      x="60" y="87"
                      text-anchor="middle"
                      font-size="72"
                      :fill="guideFill"
                      font-weight="400"
                    >{{ scriptMode === 'hiragana' ? selectedKana.hiragana : selectedKana.katakana }}</text>
                  </svg>
                  <!-- 绘图 canvas -->
                  <canvas
                    class="draw-canvas"
                    :width="CELL_SIZE"
                    :height="CELL_SIZE"
                    @mousedown="startDraw($event, ci)"
                    @mousemove="draw($event, ci)"
                    @mouseup="stopDraw"
                    @mouseleave="stopDraw"
                    @touchstart.prevent="startDrawTouch($event, ci)"
                    @touchmove.prevent="drawTouch($event, ci)"
                    @touchend.prevent="stopDraw"
                  ></canvas>
                  <!-- 清除按钮 -->
                  <button class="clear-cell-btn" @click="clearCell(ci)" title="清除此格">×</button>
                </div>
              </div>
            </div>

            <div class="grid-footer">
              <button class="btn btn-secondary" @click="clearAll">清除全部</button>
            </div>
          </div>

          <!-- 笔顺提示 -->
          <div class="stroke-hint">
            <div class="hint-title">书写要点</div>
            <div class="hint-text">
              参考字以半透明显示在米字格中，按笔顺在格内临摹。横线对齐横中线，竖线对齐竖中线，注意各部分在格内的相对位置。
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state card">
          <div class="empty-icon">✍️</div>
          <p>请从左侧选择一个假名开始练习</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { seion, dakuon, youon } from '../data/kana.js'
import { speak } from '../utils/tts.js'

const CELL_SIZE = 120

const groups = [
  { key: 'seion',  label: '清音' },
  { key: 'dakuon', label: '浊音·半浊音' },
  { key: 'youon',  label: '拗音' },
]

const activeGroup = ref('seion')
const scriptMode  = ref('hiragana')
const selectedRow = ref(null)
const selectedIndex = ref(0)
const showGuide = ref(true)
const brushSize = ref(6)
const brushColor = ref('#1f2937')
const brushColors = ['#1f2937', '#e85d9a', '#7c3aed', '#2563eb', '#059669', '#d97706']

// 4 × 3 = 12 cells
const COLS = 4
const ROWS = 3
const cells = Array.from({ length: COLS * ROWS })

// refs to canvas DOM elements
const cellRefs = ref([])
function setCellRef(el, i) {
  if (el) cellRefs.value[i] = el
}

// canvas contexts lazily initialized
const contexts = ref([])

const guideFill = computed(() => showGuide.value ? 'rgba(232,93,154,0.18)' : 'none')

const allKana = computed(() => {
  if (activeGroup.value === 'seion')  return seion
  if (activeGroup.value === 'dakuon') return dakuon
  return youon
})

const currentGroupLabel = computed(() => groups.find(g => g.key === activeGroup.value)?.label ?? '')

const currentRows = computed(() => {
  const seen = new Set()
  allKana.value.forEach(k => seen.add(k.row))
  return [...seen]
})

const filteredKana = computed(() => {
  if (!selectedRow.value) return allKana.value
  return allKana.value.filter(k => k.row === selectedRow.value)
})

const selectedKana = computed(() => filteredKana.value[selectedIndex.value] ?? null)

function selectGroup(key) {
  activeGroup.value = key
  selectedRow.value = null
  selectedIndex.value = 0
  nextTick(clearAll)
}

function selectKana(i) {
  selectedIndex.value = i
  nextTick(clearAll)
}

function prevKana() {
  if (selectedIndex.value > 0) {
    selectedIndex.value--
    nextTick(clearAll)
  }
}

function nextKana() {
  if (selectedIndex.value < filteredKana.value.length - 1) {
    selectedIndex.value++
    nextTick(clearAll)
  }
}

function toggleGuide() {
  showGuide.value = !showGuide.value
}

function playSound() {
  if (selectedKana.value) speak(selectedKana.value.hiragana)
}

// ---- Drawing logic ----
let isDrawing = false
let activeCell = -1
let lastX = 0
let lastY = 0

function getCtx(ci) {
  if (contexts.value[ci]) return contexts.value[ci]
  const wrapper = cellRefs.value[ci]
  if (!wrapper) return null
  const canvas = wrapper.querySelector('canvas.draw-canvas')
  if (!canvas) return null
  const ctx = canvas.getContext('2d')
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  contexts.value[ci] = ctx
  return ctx
}

function getPos(e, canvas) {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top)  * scaleY,
  }
}

function startDraw(e, ci) {
  isDrawing = true
  activeCell = ci
  const ctx = getCtx(ci)
  if (!ctx) return
  const pos = getPos(e, ctx.canvas)
  lastX = pos.x
  lastY = pos.y
  ctx.beginPath()
  ctx.arc(pos.x, pos.y, brushSize.value / 2, 0, Math.PI * 2)
  ctx.fillStyle = brushColor.value
  ctx.fill()
}

function draw(e, ci) {
  if (!isDrawing || activeCell !== ci) return
  const ctx = getCtx(ci)
  if (!ctx) return
  const pos = getPos(e, ctx.canvas)
  ctx.beginPath()
  ctx.moveTo(lastX, lastY)
  ctx.lineTo(pos.x, pos.y)
  ctx.strokeStyle = brushColor.value
  ctx.lineWidth = brushSize.value
  ctx.stroke()
  lastX = pos.x
  lastY = pos.y
}

function stopDraw() {
  isDrawing = false
  activeCell = -1
}

function getTouchPos(touch, canvas) {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return {
    x: (touch.clientX - rect.left) * scaleX,
    y: (touch.clientY - rect.top)  * scaleY,
  }
}

function startDrawTouch(e, ci) {
  const touch = e.touches[0]
  isDrawing = true
  activeCell = ci
  const ctx = getCtx(ci)
  if (!ctx) return
  const pos = getTouchPos(touch, ctx.canvas)
  lastX = pos.x
  lastY = pos.y
  ctx.beginPath()
  ctx.arc(pos.x, pos.y, brushSize.value / 2, 0, Math.PI * 2)
  ctx.fillStyle = brushColor.value
  ctx.fill()
}

function drawTouch(e, ci) {
  if (!isDrawing || activeCell !== ci) return
  const touch = e.touches[0]
  const ctx = getCtx(ci)
  if (!ctx) return
  const pos = getTouchPos(touch, ctx.canvas)
  ctx.beginPath()
  ctx.moveTo(lastX, lastY)
  ctx.lineTo(pos.x, pos.y)
  ctx.strokeStyle = brushColor.value
  ctx.lineWidth = brushSize.value
  ctx.stroke()
  lastX = pos.x
  lastY = pos.y
}

function clearCell(ci) {
  const ctx = getCtx(ci)
  if (!ctx) return
  ctx.clearRect(0, 0, CELL_SIZE, CELL_SIZE)
}

function clearAll() {
  // Reset context cache so fresh canvases are picked up after re-render
  contexts.value = []
  nextTick(() => {
    for (let i = 0; i < cells.length; i++) clearCell(i)
  })
}

// When kana or script changes, clear and refresh contexts
watch([selectedIndex, scriptMode], () => {
  nextTick(clearAll)
})
</script>

<style scoped>
.tracing-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 1280px;
  margin: 0 auto;
}

/* ---- Toolbar ---- */
.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 20px;
  flex-wrap: wrap;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.back-btn {
  padding: 7px 14px;
  font-size: 13px;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  white-space: nowrap;
}

.toolbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.tab-group {
  display: flex;
  background: #f3e8ff;
  border-radius: 10px;
  padding: 3px;
  gap: 3px;
}

.tab-btn {
  padding: 6px 18px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  color: #7c3aed;
  background: transparent;
  transition: all 0.2s;
  white-space: nowrap;
}

.tab-btn.active {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  box-shadow: 0 2px 8px rgba(124, 58, 237, 0.4);
}

.toolbar-right {
  flex-shrink: 0;
}

.script-toggle {
  display: flex;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 3px;
  gap: 3px;
}

.script-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  background: transparent;
  color: #6b7280;
  transition: all 0.2s;
  white-space: nowrap;
}

.script-btn.active {
  background: white;
  color: var(--primary);
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
}

/* ---- Row filter ---- */
.row-filter {
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-label {
  font-size: 13px;
  color: #6b7280;
  font-weight: 600;
  white-space: nowrap;
}

.filter-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chip {
  padding: 4px 14px;
  border-radius: 20px;
  border: 1.5px solid #e5e7eb;
  background: white;
  font-size: 13px;
  cursor: pointer;
  color: #374151;
  font-weight: 500;
  transition: all 0.15s;
}

.chip:hover {
  border-color: var(--primary-light);
  color: var(--primary);
}

.chip.active {
  background: linear-gradient(135deg, #fce7f3, #ede9fe);
  border-color: var(--primary-light);
  color: var(--primary);
  font-weight: 700;
}

/* ---- Main layout ---- */
.main-layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 16px;
  align-items: start;
}

/* ---- Kana list ---- */
.kana-list {
  padding: 16px;
  position: sticky;
  top: 80px;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.list-title {
  font-size: 14px;
  font-weight: 700;
  color: #374151;
}

.list-count {
  font-size: 12px;
  color: #9ca3af;
}

.kana-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.kana-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 4px;
  border-radius: 10px;
  border: 1.5px solid #f3f4f6;
  background: white;
  cursor: pointer;
  transition: all 0.15s;
}

.kana-item:hover {
  border-color: var(--primary-light);
  background: #fdf2f8;
}

.kana-item.active {
  background: linear-gradient(135deg, #fce7f3, #ede9fe);
  border-color: var(--primary);
  box-shadow: 0 2px 8px rgba(232, 93, 154, 0.25);
}

.ki-char {
  font-size: 22px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
}

.kana-item.active .ki-char {
  color: var(--secondary);
}

.ki-romaji {
  font-size: 10px;
  color: #9ca3af;
}

/* ---- Tracing area ---- */
.tracing-area {
  min-height: 500px;
}

.tracing-card {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Char info bar */
.char-info-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16px;
  border-bottom: 1px solid #f3e8ff;
}

.char-display {
  display: flex;
  align-items: center;
  gap: 16px;
}

.char-main {
  font-size: 64px;
  font-weight: 700;
  line-height: 1;
}

.char-main.hira { color: var(--primary); }
.char-main.kata { color: var(--secondary); }

.char-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.char-romaji {
  font-size: 22px;
  font-weight: 700;
  color: #374151;
}

.char-row-tag {
  display: inline-block;
  background: #f3e8ff;
  color: var(--secondary);
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 12px;
  font-weight: 600;
}

.char-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1.5px solid #e5e7eb;
  background: white;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #374151;
}

.action-btn:hover {
  border-color: var(--primary-light);
  background: #fdf2f8;
}

.action-btn.active {
  background: linear-gradient(135deg, #fce7f3, #ede9fe);
  border-color: var(--primary);
}

.action-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.navigate-btn {
  font-size: 22px;
  font-weight: 700;
  color: var(--secondary);
}

/* ---- Grid section ---- */
.grid-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.grid-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  flex-wrap: wrap;
  gap: 10px;
}

.grid-controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.control-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #6b7280;
  cursor: default;
}

.control-item input[type=range] {
  width: 80px;
  accent-color: var(--primary);
}

.color-options {
  display: flex;
  gap: 6px;
}

.color-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: transform 0.15s;
  outline-offset: 2px;
}

.color-dot:hover {
  transform: scale(1.2);
}

/* Canvas grid */
.canvases-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.canvas-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.cell-index {
  font-size: 11px;
  color: #d1d5db;
  font-weight: 600;
}

.canvas-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 4px;
  overflow: hidden;
}

.grid-svg {
  position: absolute;
  top: 0; left: 0;
  width: 120px;
  height: 120px;
  pointer-events: none;
}

.draw-canvas {
  position: absolute;
  top: 0; left: 0;
  width: 120px;
  height: 120px;
  /* cursor: crosshair; */
  cursor: potinter;
  background: transparent;
  touch-action: none;
}

.clear-cell-btn {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: none;
  background: rgba(229, 231, 235, 0.85);
  color: #9ca3af;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: all 0.15s;
  padding: 0;
}

.clear-cell-btn:hover {
  background: #ef4444;
  color: white;
}

.grid-footer {
  display: flex;
  justify-content: flex-end;
}

/* Stroke hint */
.stroke-hint {
  background: #fdf2f8;
  border: 1px solid #f9a8d4;
  border-radius: 12px;
  padding: 14px 18px;
}

.hint-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--primary-dark);
  margin-bottom: 6px;
}

.hint-text {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
}

/* Empty state */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 300px;
  color: #9ca3af;
  font-size: 15px;
}

.empty-icon {
  font-size: 48px;
}

/* ---- Responsive ---- */
@media (max-width: 900px) {
  .main-layout {
    grid-template-columns: 1fr;
  }
  .kana-list {
    position: static;
    max-height: none;
  }
  .kana-grid {
    grid-template-columns: repeat(5, 1fr);
  }
}

@media (max-width: 640px) {
  .toolbar { gap: 10px; }
  .page-title { font-size: 15px; }
  .anvases-row { grid-template-columns: repeat(3, 1fr); }
  .canvas-wrapper, .grid-svg, .draw-canvas { width: 100px; height: 100px; }
  .char-main { font-size: 48px; }
}
</style>
