<template>
  <div class="lesson-list">
    <div class="page-header">
      <div class="page-header-top">
        <div>
          <h1>📚 五十音课程</h1>
          <p>共10课，每课5个假名，循序渐进掌握五十音</p>
        </div>
        <button class="mistake-book-btn" @click="$router.push('/japanese/mistakes')">
          📒 错题本
          <span v-if="mistakeCount > 0" class="mistake-badge">{{ mistakeCount }}</span>
        </button>
      </div>
    </div>

    <!-- 总进度 -->
    <div class="overall-progress card">
      <div class="progress-header">
        <span class="progress-title">总体进度</span>
        <span class="progress-pct">{{ completedCount }}/10 课</span>
      </div>
      <div class="progress-bar" style="height:12px">
        <div class="progress-fill" :style="{ width: `${(completedCount / 10) * 100}%` }"></div>
      </div>
      <div class="progress-stats">
        <span>已掌握 {{ completedCount * 5 }} 个假名</span>
        <span>还剩 {{ (10 - completedCount) * 5 }} 个</span>
      </div>
    </div>

    <!-- 课程网格 -->
    <div class="lessons-grid">
      <div
        v-for="lesson in lessons"
        :key="lesson.id"
        class="lesson-item"
        :class="{
          completed: isCompleted(lesson.id),
          locked: isLocked(lesson.id),
          current: isCurrent(lesson.id)
        }"
        @click="goToLesson(lesson.id)"
      >
        <!-- 状态图标 -->
        <div class="lesson-status-icon">
          <span v-if="isCompleted(lesson.id)" class="status-done">✓</span>
          <span v-else-if="isCurrent(lesson.id)" class="status-current">▶</span>
          <span v-else-if="isLocked(lesson.id)" class="status-locked">🔒</span>
          <span v-else class="status-num">{{ lesson.id }}</span>
        </div>

        <!-- 课程信息 -->
        <div class="lesson-info">
          <div class="lesson-title">{{ lesson.title }}</div>
          <div class="lesson-desc">{{ lesson.description }}</div>

          <!-- 假名预览 -->
          <div class="chars-preview">
            <span
              v-for="char in lesson.characters"
              :key="char.romaji"
              class="char-preview"
            >{{ char.hiragana }}</span>
          </div>
        </div>

        <!-- 右侧分数/操作 -->
        <div class="lesson-right">
          <div v-if="getScore(lesson.id) > 0" class="score-badge" :class="scoreClass(lesson.id)">
            {{ getScore(lesson.id) }}%
          </div>
          <div class="lesson-action">
            <span v-if="isCompleted(lesson.id)">复习</span>
            <span v-else-if="isCurrent(lesson.id)">开始</span>
            <span v-else-if="isLocked(lesson.id)">未解锁</span>
            <span v-else>学习</span>
          </div>
          <!-- 书写考试按钮（已解锁的课程显示） -->
          <button
            v-if="!isLocked(lesson.id)"
            class="writing-quiz-btn"
            @click.stop="goToWritingQuiz(lesson.id)"
            title="书写练习"
          >
            ✍️ 书写
          </button>
        </div>
      </div>
    </div>

    <!-- 重置进度按钮 -->
    <div class="reset-section">
      <button class="btn btn-danger" @click="confirmReset">
        🔄 重置学习进度
      </button>
    </div>

    <!-- 确认弹窗 -->
    <div v-if="showResetConfirm" class="modal-overlay" @click.self="showResetConfirm = false">
      <div class="modal">
        <h3>⚠️ 确认重置</h3>
        <p>重置后所有学习进度将清空，确定要继续吗？</p>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showResetConfirm = false">取消</button>
          <button class="btn btn-danger" @click="doReset">确认重置</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { lessons } from '../data/hiragana.js'
import { isLessonCompleted, getLessonScore, resetProgress, getMistakeCount } from '../stores/progress.js'

const router = useRouter()
const showResetConfirm = ref(false)
const mistakeCount = computed(() => getMistakeCount())

const completedCount = computed(() =>
  lessons.filter(l => isLessonCompleted(l.id)).length
)

function isCompleted(id) {
  return isLessonCompleted(id)
}

function isLocked(id) {
  // 第一课不锁，之后每课需要前一课完成
  if (id === 1) return false
  return !isLessonCompleted(id - 1)
}

function isCurrent(id) {
  return !isLessonCompleted(id) && !isLocked(id)
}

function getScore(id) {
  return getLessonScore(id)
}

function scoreClass(id) {
  const s = getLessonScore(id)
  if (s >= 80) return 'score-good'
  if (s >= 60) return 'score-ok'
  return 'score-bad'
}

function goToLesson(id) {
  if (isLocked(id)) return
  router.push(`/japanese/lesson/${id}`)
}

function goToWritingQuiz(id) {
  router.push(`/japanese/writing-quiz/${id}`)
}

function confirmReset() {
  showResetConfirm.value = true
}

function doReset() {
  resetProgress()
  showResetConfirm.value = false
}
</script>

<style scoped>
.lesson-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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

.mistake-book-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background: linear-gradient(135deg, #fffbeb, #fef3c7);
  border: 1.5px solid #fde68a;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 700;
  color: #92400e;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
}

.mistake-book-btn:hover {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);
}

.mistake-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 800;
  border-radius: 10px;
}

/* 总进度 */
.overall-progress {
  padding: 20px 24px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.progress-title {
  font-weight: 700;
  font-size: 16px;
}

.progress-pct {
  font-weight: 700;
  color: var(--primary);
  font-size: 16px;
}

.progress-stats {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 13px;
  color: #6b7280;
}

/* 课程列表 */
.lessons-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lesson-item {
  display: flex;
  align-items: center;
  gap: 20px;
  background: white;
  border-radius: 16px;
  padding: 20px 24px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.lesson-item:hover:not(.locked) {
  border-color: var(--primary-light);
  transform: translateX(4px);
  box-shadow: 0 4px 20px rgba(232, 93, 154, 0.15);
}

.lesson-item.completed {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  border-color: #86efac;
}

.lesson-item.current {
  background: linear-gradient(135deg, #fdf2f8, #f3e8ff);
  border-color: var(--primary-light);
}

.lesson-item.locked {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 状态图标 */
.lesson-status-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.status-done {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.status-current {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.status-locked {
  font-size: 24px;
}

.status-num {
  background: #f3f4f6;
  color: #6b7280;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

/* 课程信息 */
.lesson-info {
  flex: 1;
}

.lesson-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
}

.lesson-desc {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 10px;
}

.chars-preview {
  display: flex;
  gap: 6px;
}

.char-preview {
  font-size: 22px;
  font-weight: 700;
  color: var(--primary);
  background: #fce7f3;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

/* 右侧 */
.lesson-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.score-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
}

.score-good {
  background: #d1fae5;
  color: #065f46;
}

.score-ok {
  background: #fef3c7;
  color: #92400e;
}

.score-bad {
  background: #fee2e2;
  color: #991b1b;
}

.lesson-action {
  font-size: 13px;
  color: var(--primary);
  font-weight: 600;
}

.writing-quiz-btn {
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  background: linear-gradient(135deg, #e0f2fe, #ddd6fe);
  color: #4338ca;
  border: 1px solid #c7d2fe;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.writing-quiz-btn:hover {
  background: linear-gradient(135deg, #bfdbfe, #c4b5fd);
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.25);
}

/* 重置 */
.reset-section {
  display: flex;
  justify-content: center;
  padding: 16px 0;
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
  .lesson-item {
    padding: 16px;
    gap: 12px;
  }
  .chars-preview {
    display: none;
  }
}
</style>
