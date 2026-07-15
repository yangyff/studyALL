<template>
  <div class="drums-course">
    <!-- 页头 -->
    <div class="page-header">
      <router-link to="/" class="back-link">← 返回首页</router-link>
      <div class="header-content">
        <div class="header-icon">🥁</div>
        <div>
          <h1>架子鼓节奏入门</h1>
          <p>从二八到十六切十六，系统掌握16种基础节奏型</p>
        </div>
      </div>
    </div>

    <!-- 总进度 -->
    <div class="overall-progress">
      <div class="progress-header">
        <span class="progress-label">学习进度</span>
        <span class="progress-value">{{ progress.completedCount }}/16 节奏型</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: `${progress.progressPercent}%` }"></div>
      </div>
      <div class="progress-stats">
        <span>已完成 {{ progress.completedCount }} 个节奏型</span>
        <span>{{ progress.progressPercent }}%</span>
      </div>
    </div>

    <!-- 分组：1拍节奏 -->
    <div class="rhythm-group">
      <div class="group-header">
        <div class="group-badge">1拍</div>
        <h2 class="group-title">单拍节奏型（1–8）</h2>
        <p class="group-desc">每个节奏型占一拍，是架子鼓最基础的节奏单元</p>
      </div>
      <div class="rhythms-grid">
        <div
          v-for="r in oneBeats"
          :key="r.id"
          class="rhythm-card"
          :class="getCardClass(r.id)"
          @click="goToLesson(r.id)"
        >
          <div class="card-num">{{ r.id }}</div>
          <div class="card-body">
            <div class="rhythm-name">{{ r.name }}</div>
            <div class="solfege">{{ r.solfege }}</div>
            <div class="rhythm-desc">{{ r.description }}</div>
          </div>
          <div class="card-right">
            <div class="status-icon">
              <span v-if="progress.isCompleted(r.id)">✓</span>
              <span v-else-if="progress.isUnlocked(r.id)">▶</span>
              <span v-else>🔒</span>
            </div>
            <div class="score-badge" v-if="progress.getQuizScore(r.id) !== null"
              :class="getScoreClass(r.id)">
              {{ progress.getQuizScore(r.id) }}分
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分组：2拍节奏 -->
    <div class="rhythm-group">
      <div class="group-header">
        <div class="group-badge two">2拍</div>
        <h2 class="group-title">双拍节奏型（9–16）</h2>
        <p class="group-desc">每个节奏型占两拍，包含更复杂的切分与附点组合</p>
      </div>
      <div class="rhythms-grid">
        <div
          v-for="r in twoBeats"
          :key="r.id"
          class="rhythm-card"
          :class="getCardClass(r.id)"
          @click="goToLesson(r.id)"
        >
          <div class="card-num">{{ r.id }}</div>
          <div class="card-body">
            <div class="rhythm-name">{{ r.name }}</div>
            <div class="solfege">{{ r.solfege }}</div>
            <div class="rhythm-desc">{{ r.description }}</div>
          </div>
          <div class="card-right">
            <div class="status-icon">
              <span v-if="progress.isCompleted(r.id)">✓</span>
              <span v-else-if="progress.isUnlocked(r.id)">▶</span>
              <span v-else>🔒</span>
            </div>
            <div class="score-badge" v-if="progress.getQuizScore(r.id) !== null"
              :class="getScoreClass(r.id)">
              {{ progress.getQuizScore(r.id) }}分
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 重置 -->
    <div class="reset-section">
      <button class="reset-btn" @click="showReset = true">🔄 重置学习进度</button>
    </div>

    <!-- 确认弹窗 -->
    <div v-if="showReset" class="modal-overlay" @click.self="showReset = false">
      <div class="modal">
        <h3>⚠️ 确认重置</h3>
        <p>重置后所有架子鼓学习进度将清空，确定继续吗？</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showReset = false">取消</button>
          <button class="btn-confirm" @click="doReset">确认重置</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { rhythms } from '../../data/drums/rhythms.js'
import { drumsProgress as progress } from '../../stores/drumsProgress.js'

const router = useRouter()
const showReset = ref(false)

const oneBeats = computed(() => rhythms.filter(r => r.beats === 1))
const twoBeats = computed(() => rhythms.filter(r => r.beats === 2))

function getCardClass(id) {
  return {
    completed: progress.isCompleted(id),
    unlocked: progress.isUnlocked(id) && !progress.isCompleted(id),
    locked: !progress.isUnlocked(id),
  }
}

function getScoreClass(id) {
  const s = progress.getQuizScore(id)
  if (s === null) return ''
  if (s >= 80) return 'good'
  if (s >= 60) return 'ok'
  return 'bad'
}

function goToLesson(id) {
  if (progress.isUnlocked(id)) {
    router.push(`/drums/lesson/${id}`)
  }
}

function doReset() {
  progress.resetProgress()
  showReset.value = false
}
</script>

<style scoped>
.drums-course {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.back-link {
  display: inline-block;
  color: #94a3b8;
  text-decoration: none;
  font-size: 14px;
  margin-bottom: 12px;
  transition: color 0.2s;
}
.back-link:hover { color: #f97316; }

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}
.header-icon {
  font-size: 48px;
  background: rgba(249, 115, 22, 0.15);
  width: 80px; height: 80px;
  border-radius: 20px;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid rgba(249, 115, 22, 0.3);
  flex-shrink: 0;
}
.header-content h1 {
  font-size: 26px; font-weight: 800; color: #1f2937; margin-bottom: 6px;
}
.header-content p { color: #6b7280; font-size: 14px; }

/* 进度条 */
.overall-progress {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  border: 1px solid #fed7aa;
  box-shadow: 0 2px 12px rgba(249, 115, 22, 0.08);
}
.progress-header { display: flex; justify-content: space-between; margin-bottom: 12px; }
.progress-label { font-weight: 600; color: #1f2937; font-size: 15px; }
.progress-value { font-weight: 700; color: #f97316; font-size: 15px; }
.progress-track {
  height: 10px; background: #fed7aa; border-radius: 5px; overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #f97316, #ef4444);
  border-radius: 5px;
  transition: width 0.6s ease;
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.4);
}
.progress-stats {
  display: flex; justify-content: space-between;
  margin-top: 8px; font-size: 12px; color: #9ca3af;
}

/* 分组 */
.rhythm-group { display: flex; flex-direction: column; gap: 16px; }

.group-header {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.group-badge {
  background: linear-gradient(135deg, #f97316, #ef4444);
  color: white;
  font-size: 12px; font-weight: 700;
  padding: 4px 12px; border-radius: 20px;
  flex-shrink: 0;
}
.group-badge.two {
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
}
.group-title { font-size: 18px; font-weight: 700; color: #1f2937; }
.group-desc { font-size: 13px; color: #9ca3af; width: 100%; margin-top: -4px; }

/* 节奏卡片网格 */
.rhythms-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.rhythm-card {
  background: white;
  border-radius: 14px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  transition: all 0.25s;
  border: 1px solid #f3f4f6;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  position: relative;
  overflow: hidden;
}
.rhythm-card::before {
  content: '';
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 4px;
  background: #e5e7eb;
  transition: background 0.3s;
}
.rhythm-card.completed::before { background: #10b981; }
.rhythm-card.unlocked::before { background: #f97316; }

.rhythm-card.locked {
  opacity: 0.5; cursor: not-allowed;
}
.rhythm-card:not(.locked):hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(249, 115, 22, 0.15);
  border-color: #fed7aa;
}
.rhythm-card.completed {
  border-color: rgba(16, 185, 129, 0.2);
  background: #f0fdf4;
}

.card-num {
  font-size: 20px; font-weight: 900;
  color: #d1d5db;
  width: 28px; text-align: center;
  flex-shrink: 0;
}
.rhythm-card.unlocked .card-num,
.rhythm-card.completed .card-num { color: #f97316; }

.card-body { flex: 1; min-width: 0; }
.rhythm-name { font-size: 15px; font-weight: 700; color: #1f2937; margin-bottom: 2px; }
.solfege {
  font-size: 13px; color: #f97316; font-weight: 600;
  letter-spacing: 2px; margin-bottom: 4px;
}
.rhythm-desc { font-size: 12px; color: #9ca3af; line-height: 1.4; }

.card-right {
  display: flex; flex-direction: column; align-items: center; gap: 6px; flex-shrink: 0;
}
.status-icon {
  font-size: 18px;
  color: #d1d5db;
}
.rhythm-card.completed .status-icon { color: #10b981; }
.rhythm-card.unlocked .status-icon { color: #f97316; }

.score-badge {
  font-size: 11px; font-weight: 700;
  padding: 2px 8px; border-radius: 20px;
  background: #f3f4f6; color: #6b7280;
}
.score-badge.good { background: #d1fae5; color: #065f46; }
.score-badge.ok   { background: #fef3c7; color: #92400e; }
.score-badge.bad  { background: #fee2e2; color: #991b1b; }

/* 重置 */
.reset-section { display: flex; justify-content: center; }
.reset-btn {
  background: transparent; border: 1px solid #e5e7eb; color: #9ca3af;
  padding: 8px 20px; border-radius: 10px; font-size: 13px; cursor: pointer; transition: all 0.2s;
}
.reset-btn:hover { border-color: #ef4444; color: #ef4444; }

/* 弹窗 */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.modal {
  background: white; border-radius: 20px; padding: 32px;
  max-width: 380px; width: 90%; text-align: center;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
}
.modal h3 { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 12px; }
.modal p { color: #6b7280; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
.modal-actions { display: flex; gap: 12px; justify-content: center; }
.btn-cancel {
  padding: 10px 24px; border-radius: 10px; border: 1px solid #e5e7eb;
  background: transparent; color: #6b7280; font-size: 14px; cursor: pointer; transition: all 0.2s;
}
.btn-cancel:hover { border-color: #6b7280; }
.btn-confirm {
  padding: 10px 24px; border-radius: 10px; border: none;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s;
}
.btn-confirm:hover { transform: scale(1.05); }

@media (max-width: 640px) {
  .rhythms-grid { grid-template-columns: 1fr; }
  .header-content h1 { font-size: 20px; }
}
</style>
