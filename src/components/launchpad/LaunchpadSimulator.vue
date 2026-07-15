<template>
  <div class="simulator-wrapper">
    <!-- 模式切换按钮 -->
    <div class="mode-tabs" v-if="showModeTabs">
      <button
        v-for="m in modes"
        :key="m.key"
        class="mode-tab"
        :class="{ active: currentMode === m.key }"
        @click="switchMode(m.key)"
      >{{ m.label }}</button>
    </div>

    <!-- 教学提示 -->
    <div class="teach-hint" v-if="teachHint">
      <span class="hint-icon">💡</span>
      <span>{{ teachHint }}</span>
    </div>

    <!-- Launchpad 主体 -->
    <div class="launchpad-body">
      <!-- 顶部功能键 -->
      <div class="top-row">
        <div
          v-for="(btn, i) in topButtons"
          :key="`top-${i}`"
          class="top-btn"
          :style="{ background: btn.color }"
          :class="{ active: btn.active, highlight: btn.highlight }"
          @click="handleTopClick(i)"
        >
          <span class="btn-label">{{ btn.label }}</span>
        </div>
        <div class="corner-btn"></div>
      </div>

      <!-- 主按键区 + 右侧按键 -->
      <div class="main-area">
        <div class="pad-grid">
          <div
            v-for="(pad, i) in pads"
            :key="`pad-${i}`"
            class="pad-btn"
            :style="{
              background: pad.color,
              boxShadow: pad.active ? `0 0 16px ${pad.color}, 0 0 32px ${pad.color}40` : 'none'
            }"
            :class="{ active: pad.active, highlight: pad.highlight }"
            @click="handlePadClick(i)"
          >
            <span v-if="pad.label" class="pad-label">{{ pad.label }}</span>
          </div>
        </div>

        <!-- 右侧按键 -->
        <div class="right-col">
          <div
            v-for="(btn, i) in rightButtons"
            :key="`right-${i}`"
            class="right-btn"
            :style="{ background: btn.color }"
            :class="{ active: btn.active }"
            @click="handleRightClick(i)"
          >
            <span class="btn-arrow">▶</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Tooltip -->
    <transition name="tooltip-fade">
      <div v-if="tooltip" class="tooltip-box" :style="tooltipStyle">
        <div class="tooltip-title">{{ tooltip.title }}</div>
        <div class="tooltip-desc">{{ tooltip.desc }}</div>
      </div>
    </transition>

    <!-- 模式说明 -->
    <div class="mode-info" v-if="modeInfo">
      <div class="mode-info-title">{{ modeInfo.title }}</div>
      <div class="mode-info-desc">{{ modeInfo.desc }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  simulatorMode: {
    type: String,
    default: 'intro', // intro | modes | session | dj
  },
  showModeTabs: {
    type: Boolean,
    default: true,
  },
})

// 模式列表
const modes = [
  { key: 'session', label: 'Session' },
  { key: 'note', label: 'Note' },
  { key: 'custom', label: 'Custom' },
  { key: 'programmer', label: 'Programmer' },
]

const currentMode = ref('session')
const tooltip = ref(null)
const tooltipStyle = ref({})

// 颜色常量
const COLORS = {
  off: '#1f2937',
  green: '#22c55e',
  red: '#ef4444',
  yellow: '#eab308',
  blue: '#3b82f6',
  purple: '#8b5cf6',
  cyan: '#06b6d4',
  pink: '#ec4899',
  orange: '#f97316',
  white: '#f1f5f9',
  dim: '#374151',
}

// 初始化64个按键
function initPads(colorFn) {
  return Array.from({ length: 64 }, (_, i) => ({
    color: colorFn ? colorFn(i) : COLORS.off,
    active: false,
    highlight: false,
    label: '',
  }))
}

const pads = ref(initPads())
const topButtons = ref(Array.from({ length: 8 }, (_, i) => ({
  color: COLORS.dim,
  active: false,
  highlight: false,
  label: ['↑', '↓', '←', '→', '○', '○', '○', '○'][i],
})))
const rightButtons = ref(Array.from({ length: 8 }, () => ({
  color: COLORS.dim,
  active: false,
})))

// 教学提示
const teachHint = computed(() => {
  if (props.simulatorMode === 'intro') return '点击任意按键，了解它的功能'
  if (props.simulatorMode === 'session') return '点击彩色按键触发 Clip，点击右侧 ▶ 触发整行场景'
  if (props.simulatorMode === 'dj') return '点击不同颜色的按键，触发不同的音乐元素'
  return null
})

// 模式说明
const modeInfo = computed(() => {
  if (props.simulatorMode !== 'modes') return null
  const infos = {
    session: { title: 'Session 模式', desc: '按键颜色对应 Ableton Live 中 Clip 的状态：绿色=播放中，黄色=待触发，红色=录制中' },
    note: { title: 'Note 模式', desc: '按键按音阶排列，可以演奏旋律和和弦，支持力度感应' },
    custom: { title: 'Custom 模式', desc: '完全自定义每个按键的 MIDI 信号和颜色，灵活控制任何参数' },
    programmer: { title: 'Programmer 模式', desc: '开发者模式，所有按键直接发送 MIDI 信号，可通过 MIDI 控制 LED 颜色' },
  }
  return infos[currentMode.value]
})

// 根据模拟器模式和当前模式初始化按键颜色
function applyModeColors() {
  const mode = props.simulatorMode === 'modes' ? currentMode.value : props.simulatorMode

  if (mode === 'session' || props.simulatorMode === 'session') {
    // Session 模式：模拟 Ableton Session View
    const sessionColors = [
      COLORS.green, COLORS.green, COLORS.yellow, COLORS.off, COLORS.red, COLORS.off, COLORS.yellow, COLORS.green,
      COLORS.off, COLORS.green, COLORS.green, COLORS.yellow, COLORS.off, COLORS.red, COLORS.off, COLORS.off,
      COLORS.yellow, COLORS.off, COLORS.green, COLORS.green, COLORS.yellow, COLORS.off, COLORS.green, COLORS.off,
      COLORS.off, COLORS.yellow, COLORS.off, COLORS.green, COLORS.off, COLORS.yellow, COLORS.off, COLORS.red,
      COLORS.green, COLORS.off, COLORS.yellow, COLORS.off, COLORS.green, COLORS.green, COLORS.off, COLORS.yellow,
      COLORS.off, COLORS.red, COLORS.off, COLORS.yellow, COLORS.off, COLORS.green, COLORS.yellow, COLORS.off,
      COLORS.yellow, COLORS.off, COLORS.green, COLORS.off, COLORS.red, COLORS.off, COLORS.green, COLORS.yellow,
      COLORS.off, COLORS.yellow, COLORS.off, COLORS.green, COLORS.off, COLORS.yellow, COLORS.off, COLORS.green,
    ]
    pads.value.forEach((p, i) => { p.color = sessionColors[i]; p.active = false })
    rightButtons.value.forEach(b => { b.color = COLORS.cyan })
  } else if (mode === 'note') {
    // Note 模式：音阶颜色
    const noteColors = ['#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899']
    pads.value.forEach((p, i) => {
      const row = Math.floor(i / 8)
      p.color = noteColors[row % 8]
      p.active = false
    })
    rightButtons.value.forEach(b => { b.color = COLORS.dim })
  } else if (mode === 'custom') {
    // Custom 模式：彩虹渐变
    pads.value.forEach((p, i) => {
      const hue = (i / 64) * 360
      p.color = `hsl(${hue}, 80%, 50%)`
      p.active = false
    })
    rightButtons.value.forEach(b => { b.color = COLORS.purple })
  } else if (mode === 'programmer') {
    // Programmer 模式：全白，显示 MIDI 号
    pads.value.forEach((p, i) => {
      const row = 7 - Math.floor(i / 8)
      const col = i % 8
      const midiNote = (row + 1) * 10 + (col + 1)
      p.color = COLORS.dim
      p.label = midiNote
      p.active = false
    })
    rightButtons.value.forEach(b => { b.color = COLORS.dim })
  } else if (props.simulatorMode === 'dj') {
    // DJ 模式：按功能分区颜色
    const djColors = [
      COLORS.red, COLORS.red, COLORS.red, COLORS.red, COLORS.orange, COLORS.orange, COLORS.orange, COLORS.orange,
      COLORS.red, COLORS.red, COLORS.red, COLORS.red, COLORS.orange, COLORS.orange, COLORS.orange, COLORS.orange,
      COLORS.green, COLORS.green, COLORS.green, COLORS.green, COLORS.blue, COLORS.blue, COLORS.blue, COLORS.blue,
      COLORS.green, COLORS.green, COLORS.green, COLORS.green, COLORS.blue, COLORS.blue, COLORS.blue, COLORS.blue,
      COLORS.purple, COLORS.purple, COLORS.purple, COLORS.purple, COLORS.yellow, COLORS.yellow, COLORS.yellow, COLORS.yellow,
      COLORS.purple, COLORS.purple, COLORS.purple, COLORS.purple, COLORS.yellow, COLORS.yellow, COLORS.yellow, COLORS.yellow,
      COLORS.cyan, COLORS.cyan, COLORS.cyan, COLORS.cyan, COLORS.pink, COLORS.pink, COLORS.pink, COLORS.pink,
      COLORS.cyan, COLORS.cyan, COLORS.cyan, COLORS.cyan, COLORS.pink, COLORS.pink, COLORS.pink, COLORS.pink,
    ]
    pads.value.forEach((p, i) => { p.color = djColors[i]; p.active = false })
    rightButtons.value.forEach(b => { b.color = COLORS.white })
  } else {
    // intro 模式：全暗
    pads.value.forEach(p => { p.color = COLORS.off; p.active = false; p.label = '' })
    rightButtons.value.forEach(b => { b.color = COLORS.dim })
  }
}

// 按键点击处理
function handlePadClick(index) {
  const pad = pads.value[index]
  const row = Math.floor(index / 8)
  const col = index % 8

  // 激活动画
  pad.active = true
  setTimeout(() => { pad.active = false }, 300)

  // 根据模式显示 tooltip
  if (props.simulatorMode === 'intro') {
    pad.color = [COLORS.green, COLORS.blue, COLORS.purple, COLORS.cyan, COLORS.pink, COLORS.orange, COLORS.yellow, COLORS.red][Math.floor(Math.random() * 8)]
    showTooltip({
      title: `按键 (${row + 1}行, ${col + 1}列)`,
      desc: `这是第 ${row * 8 + col + 1} 个按键。在 Session 模式下，它对应 Ableton Live 中第 ${col + 1} 轨道、第 ${row + 1} 个 Clip。`,
    })
  } else if (props.simulatorMode === 'session' || (props.simulatorMode === 'modes' && currentMode.value === 'session')) {
    const color = pad.color
    if (color === COLORS.green) {
      showTooltip({ title: '▶ Clip 播放中', desc: '点击停止该 Clip 的播放' })
      pad.color = COLORS.off
    } else if (color === COLORS.yellow) {
      showTooltip({ title: '⏸ Clip 待触发', desc: 'Clip 已录制，点击开始播放' })
      pad.color = COLORS.green
    } else if (color === COLORS.red) {
      showTooltip({ title: '⏺ 录制中', desc: '正在录制新的 Clip' })
    } else {
      showTooltip({ title: '空格子', desc: '此位置没有 Clip，可以在 Ableton Live 中添加' })
    }
  } else if (props.simulatorMode === 'dj') {
    const djLabels = {
      [COLORS.red]: { title: '🎵 主旋律 (Verse)', desc: '触发主歌旋律片段' },
      [COLORS.orange]: { title: '🎶 副歌 (Chorus)', desc: '触发副歌片段，能量更高' },
      [COLORS.green]: { title: '🥁 鼓机 (Drums)', desc: '触发节拍循环' },
      [COLORS.blue]: { title: '🎸 贝斯 (Bass)', desc: '触发贝斯线循环' },
      [COLORS.purple]: { title: '🎹 和弦 (Chords)', desc: '触发和弦/氛围垫音' },
      [COLORS.yellow]: { title: '🔀 过渡 (Fill)', desc: '触发过渡段或填充音' },
      [COLORS.cyan]: { title: '✨ 效果音 (FX)', desc: '触发特效采样' },
      [COLORS.pink]: { title: '🎤 人声 (Vocal)', desc: '触发人声采样' },
    }
    const info = djLabels[pad.color]
    if (info) showTooltip(info)
  }
}

function handleTopClick(index) {
  const btn = topButtons.value[index]
  btn.active = true
  setTimeout(() => { btn.active = false }, 300)
  const labels = ['向上滚动', '向下滚动', '向左滚动', '向右滚动', '功能键5', '功能键6', '功能键7', '功能键8']
  showTooltip({ title: `顶部按键 ${index + 1}`, desc: labels[index] })
}

function handleRightClick(index) {
  const btn = rightButtons.value[index]
  btn.active = true
  setTimeout(() => { btn.active = false }, 300)

  if (props.simulatorMode === 'session' || (props.simulatorMode === 'modes' && currentMode.value === 'session')) {
    // 触发整行
    const rowStart = index * 8
    for (let i = rowStart; i < rowStart + 8; i++) {
      if (pads.value[i].color !== COLORS.off) {
        pads.value[i].color = COLORS.green
        pads.value[i].active = true
        setTimeout(() => { pads.value[i].active = false }, 400)
      }
    }
    showTooltip({ title: `▶ 触发场景 ${index + 1}`, desc: '同时触发该行所有 Clip，实现无缝场景切换' })
  }
}

function switchMode(mode) {
  currentMode.value = mode
  // 清除 programmer 模式的 label
  pads.value.forEach(p => { p.label = '' })
  applyModeColors()
}

let tooltipTimer = null
function showTooltip(data) {
  tooltip.value = data
  if (tooltipTimer) clearTimeout(tooltipTimer)
  tooltipTimer = setTimeout(() => { tooltip.value = null }, 3000)
}

// 初始化
onMounted(() => {
  applyModeColors()
  // DJ 模式下随机闪烁动画
  if (props.simulatorMode === 'dj') {
    startDJAnimation()
  }
})

watch(() => props.simulatorMode, () => {
  applyModeColors()
})

// DJ 随机闪烁
let djAnimTimer = null
function startDJAnimation() {
  djAnimTimer = setInterval(() => {
    const idx = Math.floor(Math.random() * 64)
    pads.value[idx].active = true
    setTimeout(() => { pads.value[idx].active = false }, 200)
  }, 400)
}
</script>

<style scoped>
.simulator-wrapper {
  background: #0a0a0f;
  border-radius: 20px;
  padding: 24px;
  position: relative;
  border: 1px solid #1f2937;
  box-shadow: 0 0 40px rgba(139, 92, 246, 0.15);
}

/* 模式切换 */
.mode-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.mode-tab {
  padding: 6px 16px;
  border-radius: 20px;
  border: 1px solid #374151;
  background: #12121a;
  color: #94a3b8;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-tab:hover {
  border-color: #8b5cf6;
  color: #c4b5fd;
}

.mode-tab.active {
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  border-color: transparent;
  color: white;
  box-shadow: 0 0 12px rgba(139, 92, 246, 0.4);
}

/* 教学提示 */
.teach-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(139, 92, 246, 0.1);
  border: 1px solid rgba(139, 92, 246, 0.3);
  border-radius: 10px;
  padding: 8px 14px;
  margin-bottom: 16px;
  font-size: 13px;
  color: #c4b5fd;
}

/* Launchpad 主体 */
.launchpad-body {
  background: #111118;
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #1f2937;
}

/* 顶部功能键 */
.top-row {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
  align-items: center;
}

.top-btn {
  width: 36px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid rgba(255,255,255,0.05);
}

.top-btn:hover {
  filter: brightness(1.4);
  transform: scale(1.05);
}

.top-btn.active {
  filter: brightness(2);
  transform: scale(0.92);
}

.btn-label {
  font-size: 11px;
  color: rgba(255,255,255,0.6);
  font-weight: 600;
}

.corner-btn {
  width: 36px;
  height: 28px;
  border-radius: 6px;
  background: #0a0a0f;
}

/* 主区域 */
.main-area {
  display: flex;
  gap: 6px;
}

/* 8×8 按键网格 */
.pad-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  flex: 1;
}

.pad-btn {
  aspect-ratio: 1;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255,255,255,0.05);
  position: relative;
  min-width: 0;
}

.pad-btn:hover {
  filter: brightness(1.5);
  transform: scale(1.05);
}

.pad-btn.active {
  transform: scale(0.88);
  filter: brightness(2.2);
}

.pad-label {
  font-size: 9px;
  color: rgba(255,255,255,0.5);
  font-weight: 600;
  pointer-events: none;
}

/* 右侧按键 */
.right-col {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.right-btn {
  width: 36px;
  flex: 1;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid rgba(255,255,255,0.05);
}

.right-btn:hover {
  filter: brightness(1.5);
  transform: scale(1.05);
}

.right-btn.active {
  transform: scale(0.88);
  filter: brightness(2.2);
}

.btn-arrow {
  font-size: 12px;
  color: rgba(255,255,255,0.7);
}

/* Tooltip */
.tooltip-box {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(17, 17, 24, 0.95);
  border: 1px solid rgba(139, 92, 246, 0.4);
  border-radius: 12px;
  padding: 12px 16px;
  min-width: 200px;
  max-width: 300px;
  z-index: 10;
  backdrop-filter: blur(10px);
  box-shadow: 0 0 20px rgba(139, 92, 246, 0.2);
}

.tooltip-title {
  font-size: 14px;
  font-weight: 700;
  color: #c4b5fd;
  margin-bottom: 4px;
}

.tooltip-desc {
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.5;
}

.tooltip-fade-enter-active,
.tooltip-fade-leave-active {
  transition: all 0.2s ease;
}

.tooltip-fade-enter-from,
.tooltip-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px);
}

/* 模式说明 */
.mode-info {
  margin-top: 16px;
  background: rgba(6, 182, 212, 0.08);
  border: 1px solid rgba(6, 182, 212, 0.2);
  border-radius: 10px;
  padding: 12px 16px;
}

.mode-info-title {
  font-size: 14px;
  font-weight: 700;
  color: #67e8f9;
  margin-bottom: 4px;
}

.mode-info-desc {
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.5;
}
</style>
