<template>
  <div class="lesson-view">
    <!-- 头部导航 -->
    <div class="lesson-header">
      <router-link to="/drums" class="back-link">← 返回列表</router-link>
      <div class="lesson-nav">
        <button class="nav-btn" :disabled="rhythm.id <= 1" @click="goPrev">‹ 上一个</button>
        <span class="lesson-counter">{{ rhythm.id }} / 16</span>
        <button class="nav-btn" :disabled="rhythm.id >= 16 || !progress.isUnlocked(rhythm.id + 1)" @click="goNext">下一个 ›</button>
      </div>
    </div>

    <!-- 节奏型标题卡片 -->
    <div class="rhythm-title-card">
      <div class="rhythm-number">No.{{ rhythm.id }}</div>
      <div class="rhythm-info">
        <h1 class="rhythm-name">{{ rhythm.name }}</h1>
        <div class="rhythm-meta">
          <span class="meta-tag">{{ rhythm.beats }}拍</span>
          <span class="meta-tag accent">{{ rhythm.notes.length }}个音符</span>
          <span class="meta-tag" v-if="rhythm.isTriplet">三连音</span>
        </div>
        <p class="rhythm-desc">{{ rhythm.description }}</p>
      </div>
      <div class="title-complete" v-if="progress.isCompleted(rhythm.id)">
        <span class="complete-badge">✓ 已完成</span>
        <span class="score-display" v-if="progress.getQuizScore(rhythm.id) !== null">
          测验：{{ progress.getQuizScore(rhythm.id) }}分
        </span>
      </div>
    </div>

    <!-- ① 音符知识卡 -->
    <div class="note-glossary-section">
      <h2 class="section-title">📖 本节奏用到的音符</h2>
      <div class="note-cards-row">
        <div
          v-for="nt in usedNoteTypes"
          :key="nt"
          class="note-card"
          :class="{ highlighted: highlightedType === nt }"
        >
          <!-- 单音符 SVG 示意图 -->
          <div class="note-card-symbol">
            <SingleNoteIcon
              :type="nt"
              :active="highlightedType === nt"
            />
          </div>
          <div class="note-card-info">
            <div class="note-card-name">{{ NOTE_META[nt].name }}</div>
            <div class="note-card-duration">时值：{{ NOTE_META[nt].duration }}</div>
            <div class="note-card-tip">{{ NOTE_META[nt].tip }}</div>
          </div>
        </div>
      </div>

      <!-- 时值对比条 -->
      <div class="note-reference-bar">
        <div class="ref-label">时值对比（以四分音符 = 1拍 为基准）</div>
        <div class="ref-items">
          <div v-for="nt in usedNoteTypes" :key="nt" class="ref-item">
            <div class="ref-bar-wrap">
              <div class="ref-bar-fill" :style="{ width: `${Math.min(NOTE_META[nt].ratio, 2) / 2 * 100}%`, background: NOTE_META[nt].color }"></div>
            </div>
            <span class="ref-bar-label">{{ NOTE_META[nt].name }}</span>
            <span class="ref-bar-value">{{ NOTE_META[nt].duration }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ② 节奏可视化 -->
    <div class="visualizer-section">
      <h2 class="section-title">🎵 节奏可视化</h2>

      <!-- 速度 + 播放 -->
      <div class="controls">
        <div class="bpm-control">
          <label>速度</label>
          <button class="bpm-btn" @click="bpm = Math.max(40, bpm - 10)">－</button>
          <span class="bpm-val">{{ bpm }} BPM</span>
          <button class="bpm-btn" @click="bpm = Math.min(200, bpm + 10)">＋</button>
        </div>
        <div class="play-controls">
          <button class="play-btn" :class="{ active: isLooping }" @click="toggleLoop">
            <span v-if="isLooping">⏸ 停止</span>
            <span v-else>▶ 循环播放</span>
          </button>
          <button class="play-once-btn" :disabled="isLooping" @click="playOnce">
            ▷ 播放一遍
          </button>
        </div>
      </div>

      <!-- 乐谱：用 RhythmNotation 绘制 -->
      <div class="notation-box">
        <div class="notation-label">五线谱</div>
        <div class="notation-display">
          <RhythmNotation
            :rhythmId="rhythm.id"
            :activeNote="activeNote"
          />
        </div>
      </div>

      <!-- 简谱行 -->
      <div class="solfege-strip">
        <div class="strip-label">简谱</div>
        <div class="strip-content">
          <span
            v-for="(note, idx) in rhythm.notes"
            :key="idx"
            class="solfege-atom"
            :class="{ active: activeNote === idx }"
          >
            <span class="sa-x">{{ note.label }}</span>
            <span class="sa-underlines">
              <span class="sa-ul" v-if="['sixteenth','dotted_eighth'].includes(note.type)"></span>
              <span class="sa-ul" v-if="note.type === 'sixteenth'"></span>
            </span>
            <span class="sa-dot" v-if="['dotted_eighth','dotted_quarter'].includes(note.type)">.</span>
          </span>
        </div>
      </div>

      <!-- 划拍行 -->
      <div class="stroke-strip">
        <div class="strip-label">划拍</div>
        <div class="strip-content">
          <span
            v-for="(s, i) in rhythm.strokes"
            :key="i"
            class="stroke-atom"
            :class="{ active: activeNote === i }"
          >{{ s }}</span>
        </div>
      </div>
    </div>

    <!-- ③ 互动练习 -->
    <div class="practice-section">
      <h2 class="section-title">🥁 互动练习</h2>
      <p class="practice-intro">开启循环播放后，跟着节奏点击鼓面，击中亮灯时算准确。</p>

      <div class="drum-pad-area">
        <div class="drum-visual">
          <button class="drum-pad" :class="{ hitting: isHitting }" @click="handlePadHit" @touchstart.prevent="handlePadHit">
            <span class="pad-icon">🥁</span>
            <span class="pad-text">点击打击</span>
          </button>
          <div class="beat-indicators">
            <div
              v-for="(note, idx) in rhythm.notes" :key="idx"
              class="beat-dot"
              :class="{ lit: activeNote === idx, hit: hitIndicators[idx] }"
            ></div>
          </div>
        </div>

        <div class="accuracy-display">
          <div class="accuracy-ring" :class="accuracyClass">
            <span class="accuracy-num">{{ accuracy }}%</span>
            <span class="accuracy-label">准确率</span>
          </div>
          <div class="practice-stats">
            <div class="stat-item"><span class="stat-val">{{ practiceHits }}</span><span class="stat-lbl">总击打</span></div>
            <div class="stat-item"><span class="stat-val">{{ goodHits }}</span><span class="stat-lbl">准确</span></div>
            <div class="stat-item"><span class="stat-val green">{{ progress.getPracticeCount(rhythm.id) }}</span><span class="stat-lbl">练习次数</span></div>
          </div>
        </div>
      </div>

      <div class="exercise-tips">
        <div v-for="ex in rhythm.exercises" :key="ex.id" class="tip-card">
          <span class="tip-icon">💡</span>
          <span class="tip-text">{{ ex.description }}</span>
        </div>
      </div>

      <div class="practice-actions">
        <button class="action-btn reset" @click="resetPractice">重置练习</button>
        <button class="action-btn quiz" @click="goToQuiz">去做测验 →</button>
        <button class="action-btn complete" v-if="!progress.isCompleted(rhythm.id)" @click="markDone">标记完成 ✓</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getRhythm, NOTE } from '../../data/drums/rhythms.js'
import { drumsProgress as progress } from '../../stores/drumsProgress.js'
import { playDrumHit, loopRhythm, playRhythm, resumeAudio } from '../../utils/drumAudio.js'
import RhythmNotation from '../../components/drums/RhythmNotation.vue'
import SingleNoteIcon from '../../components/drums/SingleNoteIcon.vue'

// ── page logic ───────────────────────────────────────────────────
const route  = useRoute()
const router = useRouter()

const rhythm = computed(() => getRhythm(route.params.id) || getRhythm(1))

const bpm        = ref(80)
const isLooping  = ref(false)
const activeNote = ref(-1)
let   stopLoop   = null

const isHitting    = ref(false)
const practiceHits = ref(0)
const goodHits     = ref(0)
const hitIndicators = ref([])
const highlightedType = ref(null)

const NOTE_META = {
  [NOTE.QUARTER]: {
    name: '四分音符', duration: '1拍', ratio: 1, color: '#3b82f6',
    tip: '实心符头 + 一条竖杆，是最基本的时值单位',
  },
  [NOTE.EIGHTH]: {
    name: '八分音符', duration: '1/2拍', ratio: 0.5, color: '#8b5cf6',
    tip: '符头 + 竖杆 + 一根弯旗，两个合成一拍',
  },
  [NOTE.SIXTEENTH]: {
    name: '十六分音符', duration: '1/4拍', ratio: 0.25, color: '#ec4899',
    tip: '符头 + 竖杆 + 两根旗，四个合成一拍',
  },
  [NOTE.DOTTED_EIGHTH]: {
    name: '附点八分音符', duration: '3/4拍', ratio: 0.75, color: '#f59e0b',
    tip: '八分音符右侧加圆点，时值延长一半变成 3/4 拍',
  },
  [NOTE.DOTTED_QUARTER]: {
    name: '附点四分音符', duration: '1.5拍', ratio: 1.5, color: '#10b981',
    tip: '四分音符右侧加圆点，时值延长为 1.5 拍',
  },
  [NOTE.TRIPLET]: {
    name: '三连音（八分）', duration: '各占 1/3 拍', ratio: 0.333, color: '#06b6d4',
    tip: '三个音符顶部标"3"，将一拍均分为三份演奏',
  },
}

const usedNoteTypes = computed(() => {
  const seen = new Set()
  return rhythm.value.notes
    .map(n => n.type)
    .filter(t => { if (seen.has(t)) return false; seen.add(t); return true })
})

const accuracy = computed(() =>
  practiceHits.value === 0 ? 0 : Math.round((goodHits.value / practiceHits.value) * 100)
)
const accuracyClass = computed(() => {
  if (practiceHits.value === 0) return 'idle'
  const a = accuracy.value
  return a >= 80 ? 'good' : a >= 60 ? 'ok' : 'bad'
})

function onBeat(idx) {
  activeNote.value = idx
  highlightedType.value = rhythm.value.notes[idx]?.type
  setTimeout(() => {
    if (activeNote.value === idx) activeNote.value = -1
    highlightedType.value = null
  }, 200)
}

function playOnce() {
  resumeAudio()
  activeNote.value = -1
  hitIndicators.value = new Array(rhythm.value.notes.length).fill(false)
  playRhythm(rhythm.value, bpm.value, onBeat)
  progress.incrementPractice(rhythm.value.id)
}

function toggleLoop() {
  resumeAudio()
  if (isLooping.value) {
    stopLoop?.(); stopLoop = null
    isLooping.value = false
    activeNote.value = -1
    highlightedType.value = null
  } else {
    isLooping.value = true
    hitIndicators.value = new Array(rhythm.value.notes.length).fill(false)
    stopLoop = loopRhythm(rhythm.value, bpm.value, onBeat)
    progress.incrementPractice(rhythm.value.id)
  }
}

function stopAll() {
  stopLoop?.(); stopLoop = null
  isLooping.value = false
  activeNote.value = -1
  highlightedType.value = null
}

function handlePadHit() {
  resumeAudio()
  playDrumHit('hihat')
  isHitting.value = true
  setTimeout(() => { isHitting.value = false }, 120)
  practiceHits.value++
  if (isLooping.value && activeNote.value >= 0) {
    goodHits.value++
    hitIndicators.value[activeNote.value] = true
    setTimeout(() => { hitIndicators.value[activeNote.value] = false }, 300)
  } else if (!isLooping.value) {
    goodHits.value++
  }
}

function resetPractice() {
  practiceHits.value = 0
  goodHits.value = 0
  hitIndicators.value = []
  stopAll()
}

function markDone()  { progress.markCompleted(rhythm.value.id) }
function goToQuiz()  { stopAll(); router.push(`/drums/quiz/${rhythm.value.id}`) }
function goPrev()    { stopAll(); router.push(`/drums/lesson/${rhythm.value.id - 1}`) }
function goNext()    { stopAll(); router.push(`/drums/lesson/${rhythm.value.id + 1}`) }

watch(() => route.params.id, () => { stopAll(); resetPractice() })
onUnmounted(() => { stopAll() })
onMounted(() => { hitIndicators.value = new Array(rhythm.value.notes.length).fill(false) })
</script>

<style scoped>
.lesson-view {
  max-width: 860px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 28px;
}

/* 头部 */
.lesson-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.back-link { color: #9ca3af; text-decoration: none; font-size: 14px; transition: color .2s; }
.back-link:hover { color: #f97316; }
.lesson-nav { display: flex; align-items: center; gap: 12px; }
.nav-btn { background: white; border: 1px solid #e5e7eb; color: #6b7280; padding: 6px 14px; border-radius: 8px; font-size: 13px; cursor: pointer; transition: all .2s; }
.nav-btn:hover:not(:disabled) { border-color: #f97316; color: #f97316; }
.nav-btn:disabled { opacity: .4; cursor: not-allowed; }
.lesson-counter { font-size: 14px; font-weight: 600; color: #6b7280; }

/* 标题卡片 */
.rhythm-title-card { background: linear-gradient(135deg,#fff7ed,#fff); border-radius: 20px; padding: 28px; border: 1px solid #fed7aa; display: flex; align-items: flex-start; gap: 20px; box-shadow: 0 4px 20px rgba(249,115,22,.1); }
.rhythm-number { font-size: 40px; font-weight: 900; background: linear-gradient(135deg,#f97316,#ef4444); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; flex-shrink: 0; line-height: 1; }
.rhythm-info { flex: 1; }
.rhythm-name { font-size: 28px; font-weight: 800; color: #1f2937; margin-bottom: 8px; }
.rhythm-meta { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
.meta-tag { font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 20px; background: #fef3c7; color: #92400e; }
.meta-tag.accent { background: #fed7aa; color: #c2410c; }
.rhythm-desc { font-size: 14px; color: #6b7280; line-height: 1.6; }
.title-complete { display: flex; flex-direction: column; align-items: center; gap: 6px; flex-shrink: 0; }
.complete-badge { background: #d1fae5; color: #065f46; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; }
.score-display { font-size: 12px; color: #6b7280; }

/* 共用白卡 */
.note-glossary-section,
.visualizer-section,
.practice-section {
  background: white; border-radius: 20px; padding: 24px;
  border: 1px solid #f3f4f6; box-shadow: 0 2px 12px rgba(0,0,0,.05);
}
.section-title { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 20px; }

/* ① 音符知识卡 */
.note-cards-row { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; }
.note-card {
  display: flex; align-items: flex-start; gap: 12px;
  background: #f9fafb; border-radius: 14px; padding: 14px 16px;
  border: 2px solid transparent; transition: all .2s;
  flex: 1; min-width: 180px;
}
.note-card.highlighted { background: #fff7ed; border-color: #f97316; box-shadow: 0 0 14px rgba(249,115,22,.2); }
.note-card-symbol { flex-shrink: 0; width: 80px; display: flex; align-items: center; justify-content: center; min-height: 110px; }
.note-card-info { flex: 1; }
.note-card-name { font-size: 14px; font-weight: 700; color: #1f2937; margin-bottom: 2px; }
.note-card-duration { font-size: 12px; color: #f97316; font-weight: 600; margin-bottom: 4px; }
.note-card-tip { font-size: 12px; color: #6b7280; line-height: 1.5; }

/* 时值对比条 */
.note-reference-bar { background: #f9fafb; border-radius: 12px; padding: 16px; }
.ref-label { font-size: 12px; color: #9ca3af; margin-bottom: 12px; }
.ref-items { display: flex; flex-direction: column; gap: 8px; }
.ref-item { display: flex; align-items: center; gap: 10px; }
.ref-bar-wrap { width: 160px; height: 10px; background: #e5e7eb; border-radius: 5px; overflow: hidden; flex-shrink: 0; }
.ref-bar-fill { height: 100%; border-radius: 5px; transition: width .4s ease; }
.ref-bar-label { font-size: 12px; font-weight: 600; color: #374151; min-width: 90px; }
.ref-bar-value { font-size: 12px; color: #9ca3af; }

/* ② 可视化 */
.controls { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; margin-bottom: 20px; }
.bpm-control { display: flex; align-items: center; gap: 8px; background: #f9fafb; border-radius: 10px; padding: 8px 14px; }
.bpm-control label { font-size: 13px; color: #6b7280; font-weight: 500; }
.bpm-btn { background: white; border: 1px solid #e5e7eb; color: #374151; width: 28px; height: 28px; border-radius: 6px; font-size: 16px; cursor: pointer; transition: all .2s; display: flex; align-items: center; justify-content: center; }
.bpm-btn:hover { border-color: #f97316; color: #f97316; }
.bpm-val { font-size: 15px; font-weight: 700; color: #f97316; min-width: 72px; text-align: center; }
.play-controls { display: flex; gap: 10px; }
.play-btn { padding: 10px 20px; border-radius: 10px; border: none; background: linear-gradient(135deg,#f97316,#ef4444); color: white; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s; }
.play-btn:hover { transform: scale(1.05); }
.play-btn.active { background: linear-gradient(135deg,#6b7280,#4b5563); }
.play-once-btn { padding: 10px 20px; border-radius: 10px; border: 1px solid #fed7aa; background: white; color: #f97316; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s; }
.play-once-btn:hover:not(:disabled) { background: #fff7ed; }
.play-once-btn:disabled { opacity: .4; cursor: not-allowed; }

/* 乐谱框 */
.notation-box { display: flex; align-items: center; gap: 12px; background: #f0f4ff; border-radius: 14px; padding: 16px 20px; margin-bottom: 14px; border: 1px solid #dbeafe; }
.notation-label { font-size: 11px; color: #9ca3af; font-weight: 600; writing-mode: vertical-rl; flex-shrink: 0; }
.notation-display { flex: 1; display: flex; align-items: center; min-height: 100px; overflow-x: auto; }

/* 简谱行 */
.solfege-strip, .stroke-strip {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 14px; border-radius: 10px; background: #f9fafb;
  margin-bottom: 10px;
}
.strip-label { font-size: 11px; color: #9ca3af; font-weight: 600; min-width: 28px; }
.strip-content { display: flex; gap: 16px; align-items: flex-end; flex-wrap: wrap; }

.solfege-atom {
  display: inline-flex; flex-direction: column; align-items: center;
  transition: all .12s;
  position: relative;
}
.solfege-atom.active .sa-x { color: #f97316; transform: scale(1.2); }
.sa-x { font-size: 22px; font-weight: 800; color: #1e3a5f; font-family: 'Courier New', monospace; line-height: 1; transition: all .12s; }
.sa-underlines { display: flex; flex-direction: column; gap: 2px; align-items: center; }
.sa-ul { display: block; width: 18px; height: 2px; background: #1e3a5f; border-radius: 1px; }
.solfege-atom.active .sa-ul { background: #f97316; }
.sa-dot { font-size: 18px; font-weight: 700; color: #374151; position: absolute; right: -8px; bottom: 0; }
.solfege-atom.active .sa-dot { color: #f97316; }

.stroke-atom { font-size: 22px; color: #9ca3af; transition: all .12s; }
.stroke-atom.active { color: #f97316; transform: scale(1.3); }

/* ③ 练习区 */
.practice-intro { font-size: 14px; color: #6b7280; margin-bottom: 20px; line-height: 1.6; }
.drum-pad-area { display: flex; align-items: center; gap: 28px; flex-wrap: wrap; margin-bottom: 24px; }
.drum-visual { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.drum-pad { width: 140px; height: 140px; border-radius: 50%; background: radial-gradient(circle,#fde68a 0%,#f97316 60%,#c2410c 100%); border: 4px solid #92400e; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; transition: all .1s; user-select: none; box-shadow: 0 8px 24px rgba(249,115,22,.3); }
.drum-pad:active, .drum-pad.hitting { transform: scale(.92); }
.pad-icon { font-size: 40px; pointer-events: none; }
.pad-text { font-size: 13px; color: white; font-weight: 600; pointer-events: none; }
.beat-indicators { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; max-width: 160px; }
.beat-dot { width: 12px; height: 12px; border-radius: 50%; background: #e5e7eb; transition: all .1s; }
.beat-dot.lit { background: #f97316; box-shadow: 0 0 8px #f97316; }
.beat-dot.hit { background: #10b981; box-shadow: 0 0 8px #10b981; }
.accuracy-display { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.accuracy-ring { width: 90px; height: 90px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 4px solid #e5e7eb; transition: border-color .3s; }
.accuracy-ring.good { border-color: #10b981; }
.accuracy-ring.ok   { border-color: #eab308; }
.accuracy-ring.bad  { border-color: #ef4444; }
.accuracy-ring.idle { border-color: #e5e7eb; }
.accuracy-num { font-size: 22px; font-weight: 800; color: #1f2937; line-height: 1; }
.accuracy-label { font-size: 11px; color: #9ca3af; }
.practice-stats { display: flex; gap: 20px; }
.stat-item { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.stat-val { font-size: 22px; font-weight: 800; color: #1f2937; }
.stat-val.green { color: #10b981; }
.stat-lbl { font-size: 11px; color: #9ca3af; }
.exercise-tips { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
.tip-card { display: flex; align-items: flex-start; gap: 10px; background: #fffbeb; border-radius: 10px; padding: 12px 16px; border: 1px solid #fde68a; }
.tip-icon { font-size: 16px; flex-shrink: 0; }
.tip-text { font-size: 13px; color: #374151; line-height: 1.5; }
.practice-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.action-btn { padding: 12px 24px; border-radius: 12px; border: none; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s; }
.action-btn.reset { background: white; border: 1px solid #e5e7eb; color: #6b7280; }
.action-btn.reset:hover { border-color: #9ca3af; color: #374151; }
.action-btn.quiz { background: linear-gradient(135deg,#8b5cf6,#6366f1); color: white; box-shadow: 0 4px 12px rgba(139,92,246,.3); }
.action-btn.quiz:hover { transform: translateY(-2px); }
.action-btn.complete { background: linear-gradient(135deg,#10b981,#059669); color: white; box-shadow: 0 4px 12px rgba(16,185,129,.3); }
.action-btn.complete:hover { transform: translateY(-2px); }

@media (max-width: 640px) {
  .rhythm-title-card { flex-wrap: wrap; }
  .note-cards-row { flex-direction: column; }
  .drum-pad-area { justify-content: center; }
  .practice-actions { justify-content: center; }
}
</style>
