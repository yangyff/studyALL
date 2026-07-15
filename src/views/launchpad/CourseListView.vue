<template>
  <div class="course-list">
    <!-- 页头 -->
    <div class="page-header">
      <div class="header-back">
        <router-link to="/" class="back-link">← 返回首页</router-link>
      </div>
      <div class="header-content">
        <div class="header-icon">🎹</div>
        <div>
          <h1>Launchpad X 完全指南</h1>
          <p>从零开始，掌握 Launchpad X 的所有核心功能</p>
        </div>
      </div>
    </div>

    <!-- 总进度 -->
    <div class="overall-progress">
      <div class="progress-header">
        <span class="progress-label">总体学习进度</span>
        <span class="progress-value">{{ store.completedChapters }}/4 章</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: `${store.totalProgress}%` }"></div>
      </div>
      <div class="progress-stats">
        <span>已完成 {{ store.completedChapters }} 章</span>
        <span>{{ store.totalProgress }}%</span>
      </div>
    </div>

    <!-- 章节卡片 -->
    <div class="chapters-grid">
      <div
        v-for="chapter in chapters"
        :key="chapter.id"
        class="chapter-card"
        :class="getStatusClass(chapter.id)"
        @click="goToChapter(chapter.id)"
      >
        <!-- 状态标签 -->
        <div class="chapter-status-badge" :class="getStatusClass(chapter.id)">
          <span v-if="getStatus(chapter.id) === 'completed'">✓ 已完成</span>
          <span v-else-if="getStatus(chapter.id) === 'in-progress'">▶ 进行中</span>
          <span v-else>未开始</span>
        </div>

        <!-- 章节图标 -->
        <div class="chapter-icon" :style="{ background: `${chapter.color}20`, color: chapter.color }">
          {{ chapter.icon }}
        </div>

        <!-- 章节信息 -->
        <div class="chapter-info">
          <div class="chapter-num">第 {{ chapter.id }} 章</div>
          <h3 class="chapter-title">{{ chapter.title }}</h3>
          <p class="chapter-desc">{{ chapter.description }}</p>
          <div class="chapter-meta">
            <span class="meta-item">⏱ {{ chapter.duration }}</span>
            <span class="meta-item">📝 {{ getQuizCount(chapter.id) }} 道测试题</span>
          </div>
        </div>

        <!-- 测试分数 -->
        <div class="chapter-score" v-if="store.getQuizScore(chapter.id) !== null">
          <div class="score-ring" :class="getScoreClass(chapter.id)">
            <span class="score-num">{{ store.getQuizScore(chapter.id) }}</span>
            <span class="score-unit">分</span>
          </div>
        </div>

        <!-- 进入按钮 -->
        <div class="chapter-action">
          <button class="action-btn" :style="{ background: chapter.color }">
            <span v-if="getStatus(chapter.id) === 'completed'">复习</span>
            <span v-else-if="getStatus(chapter.id) === 'in-progress'">继续</span>
            <span v-else>开始</span>
            →
          </button>
        </div>
      </div>
    </div>

    <!-- 总测试入口 -->
    <div class="final-quiz-section" :class="{ available: store.completedChapters >= 2 }">
      <div class="final-quiz-content">
        <div class="final-icon">🏆</div>
        <div class="final-info">
          <h3>综合测试</h3>
          <p>完成至少2章后解锁，共15道题，60分及以上通过</p>
          <div v-if="store.getQuizScore(0) !== null" class="final-score">
            上次得分：<strong>{{ store.getQuizScore(0) }}分</strong>
          </div>
        </div>
        <button
          class="final-btn"
          :disabled="store.completedChapters < 2"
          @click="goToFinalQuiz"
        >
          {{ store.completedChapters < 2 ? `🔒 还需完成 ${2 - store.completedChapters} 章` : '开始测试 →' }}
        </button>
      </div>
    </div>

    <!-- 重置按钮 -->
    <div class="reset-section">
      <button class="reset-btn" @click="showReset = true">🔄 重置学习进度</button>
    </div>

    <!-- 确认弹窗 -->
    <div v-if="showReset" class="modal-overlay" @click.self="showReset = false">
      <div class="modal">
        <h3>⚠️ 确认重置</h3>
        <p>重置后所有 Launchpad X 学习进度将清空，确定要继续吗？</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showReset = false">取消</button>
          <button class="btn-confirm" @click="doReset">确认重置</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { chapters } from '../../data/launchpad/chapters.js'
import { quizzes } from '../../data/launchpad/quizzes.js'
import { useLaunchpadStore } from '../../stores/launchpadProgress.js'

const router = useRouter()
const store = useLaunchpadStore()
const showReset = ref(false)

function getStatus(id) {
  return store.getChapterStatus(id)
}

function getStatusClass(id) {
  const s = getStatus(id)
  return { completed: s === 'completed', 'in-progress': s === 'in-progress' }
}

function getQuizCount(id) {
  return quizzes[id]?.length || 0
}

function getScoreClass(id) {
  const score = store.getQuizScore(id)
  if (score === null) return ''
  if (score >= 80) return 'score-good'
  if (score >= 60) return 'score-ok'
  return 'score-bad'
}

function goToChapter(id) {
  store.startChapter(id)
  router.push(`/launchpad/chapter/${id}`)
}

function goToFinalQuiz() {
  if (store.completedChapters >= 2) {
    router.push('/launchpad/quiz/0')
  }
}

function doReset() {
  store.resetProgress()
  showReset.value = false
}
</script>

<style scoped>
.course-list {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

/* 页头 */
.page-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.back-link {
  color: #94a3b8;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.back-link:hover { color: #c4b5fd; }

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-icon {
  font-size: 48px;
  background: rgba(139, 92, 246, 0.15);
  width: 80px;
  height: 80px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(139, 92, 246, 0.3);
}

.header-content h1 {
  font-size: 28px;
  font-weight: 800;
  color: #f1f5f9;
  margin-bottom: 6px;
}

.header-content p {
  color: #94a3b8;
  font-size: 15px;
}

/* 总进度 */
.overall-progress {
  background: #12121a;
  border-radius: 16px;
  padding: 20px 24px;
  border: 1px solid #1f2937;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.progress-label {
  font-weight: 600;
  color: #f1f5f9;
  font-size: 15px;
}

.progress-value {
  font-weight: 700;
  color: #8b5cf6;
  font-size: 15px;
}

.progress-track {
  height: 10px;
  background: #1f2937;
  border-radius: 5px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #8b5cf6, #06b6d4);
  border-radius: 5px;
  transition: width 0.6s ease;
  box-shadow: 0 0 10px rgba(139, 92, 246, 0.5);
}

.progress-stats {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 12px;
  color: #475569;
}

/* 章节卡片 */
.chapters-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chapter-card {
  background: #12121a;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid #1f2937;
  position: relative;
  overflow: hidden;
}

.chapter-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #1f2937;
  transition: background 0.3s;
}

.chapter-card.completed::before { background: #10b981; }
.chapter-card.in-progress::before { background: #8b5cf6; }

.chapter-card:hover {
  border-color: #374151;
  transform: translateX(4px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}

.chapter-card.completed {
  border-color: rgba(16, 185, 129, 0.2);
}

.chapter-card.in-progress {
  border-color: rgba(139, 92, 246, 0.2);
}

/* 状态标签 */
.chapter-status-badge {
  position: absolute;
  top: 12px;
  right: 16px;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
  background: #1f2937;
  color: #475569;
}

.chapter-status-badge.completed {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.chapter-status-badge.in-progress {
  background: rgba(139, 92, 246, 0.15);
  color: #8b5cf6;
}

/* 章节图标 */
.chapter-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}

/* 章节信息 */
.chapter-info {
  flex: 1;
}

.chapter-num {
  font-size: 11px;
  color: #475569;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.chapter-title {
  font-size: 17px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 6px;
}

.chapter-desc {
  font-size: 13px;
  color: #64748b;
  line-height: 1.5;
  margin-bottom: 10px;
}

.chapter-meta {
  display: flex;
  gap: 16px;
}

.meta-item {
  font-size: 12px;
  color: #475569;
}

/* 分数环 */
.chapter-score {
  flex-shrink: 0;
}

.score-ring {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px solid #374151;
}

.score-ring.score-good { border-color: #10b981; }
.score-ring.score-ok { border-color: #eab308; }
.score-ring.score-bad { border-color: #ef4444; }

.score-num {
  font-size: 16px;
  font-weight: 800;
  color: #f1f5f9;
  line-height: 1;
}

.score-unit {
  font-size: 10px;
  color: #64748b;
}

/* 操作按钮 */
.chapter-action {
  flex-shrink: 0;
}

.action-btn {
  padding: 8px 18px;
  border-radius: 10px;
  border: none;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  opacity: 0.9;
}

.action-btn:hover {
  opacity: 1;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

/* 总测试 */
.final-quiz-section {
  background: #12121a;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #1f2937;
  opacity: 0.6;
  transition: all 0.3s;
}

.final-quiz-section.available {
  opacity: 1;
  border-color: rgba(234, 179, 8, 0.3);
  box-shadow: 0 0 20px rgba(234, 179, 8, 0.05);
}

.final-quiz-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.final-icon {
  font-size: 40px;
  width: 64px;
  height: 64px;
  background: rgba(234, 179, 8, 0.1);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.final-info {
  flex: 1;
}

.final-info h3 {
  font-size: 18px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 4px;
}

.final-info p {
  font-size: 13px;
  color: #64748b;
}

.final-score {
  margin-top: 6px;
  font-size: 13px;
  color: #94a3b8;
}

.final-score strong {
  color: #eab308;
}

.final-btn {
  padding: 12px 24px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #eab308, #f97316);
  color: white;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
}

.final-btn:disabled {
  background: #1f2937;
  color: #475569;
  cursor: not-allowed;
}

.final-btn:not(:disabled):hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(234, 179, 8, 0.3);
}

/* 重置 */
.reset-section {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}

.reset-btn {
  background: transparent;
  border: 1px solid #374151;
  color: #475569;
  padding: 8px 20px;
  border-radius: 10px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-btn:hover {
  border-color: #ef4444;
  color: #ef4444;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: #12121a;
  border: 1px solid #374151;
  border-radius: 20px;
  padding: 32px;
  max-width: 400px;
  width: 90%;
  text-align: center;
}

.modal h3 {
  font-size: 20px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 12px;
}

.modal p {
  color: #64748b;
  margin-bottom: 24px;
  font-size: 14px;
  line-height: 1.6;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn-cancel {
  padding: 10px 24px;
  border-radius: 10px;
  border: 1px solid #374151;
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover { border-color: #94a3b8; color: #f1f5f9; }

.btn-confirm {
  padding: 10px 24px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-confirm:hover { transform: scale(1.05); }

@media (max-width: 768px) {
  .chapter-card { flex-wrap: wrap; gap: 12px; }
  .chapter-score { display: none; }
  .final-quiz-content { flex-wrap: wrap; }
}
</style>
