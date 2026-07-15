<template>
  <div class="platform-home">
    <!-- 英雄区 -->
    <section class="hero">
      <div class="hero-bg">
        <div class="bg-orb orb1"></div>
        <div class="bg-orb orb2"></div>
        <div class="bg-orb orb3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-badge">🚀 个人学习空间</div>
        <h1 class="hero-title">
          学习<span class="gradient-text">任何东西</span><br>
          都在这里
        </h1>
        <p class="hero-desc">
          把想学的知识都放进来，系统化学习，追踪进度，持续成长
        </p>
      </div>
    </section>

    <!-- 学科卡片 -->
    <section class="subjects-section">
      <h2 class="section-title">📚 我的学习计划</h2>
      <div class="subjects-grid">
        <!-- 日语学习 -->
        <div class="subject-card japanese" @click="$router.push('/japanese/lessons')">
          <div class="card-glow"></div>
          <div class="card-header">
            <div class="subject-icon">🌸</div>
            <div class="subject-status">
              <span class="status-badge active">学习中</span>
            </div>
          </div>
          <h3 class="subject-title">日语学习</h3>
          <p class="subject-desc">从五十音开始，循序渐进掌握日语基础，目标 JLPT N2</p>
          <div class="subject-progress">
            <div class="progress-bar-mini">
              <div class="progress-fill-mini" :style="{ width: `${jpProgress}%` }"></div>
            </div>
            <span class="progress-text">{{ jpStore.completedLessons.length }}/10 课</span>
          </div>
          <div class="subject-tags">
            <span class="tag">五十音</span>
            <span class="tag">假名</span>
            <span class="tag">N2</span>
          </div>
          <div class="card-action">开始学习 →</div>
        </div>

        <!-- Launchpad X -->
        <div class="subject-card launchpad" @click="$router.push('/launchpad')">
          <div class="card-glow launchpad-glow"></div>
          <div class="card-header">
            <div class="subject-icon">🎹</div>
            <div class="subject-status">
              <span class="status-badge" :class="lpStatusClass">{{ lpStatusText }}</span>
            </div>
          </div>
          <h3 class="subject-title">Launchpad X</h3>
          <p class="subject-desc">从零掌握 Launchpad X，配合 Ableton Live 进行 DJ 表演和音乐制作</p>
          <div class="subject-progress">
            <div class="progress-bar-mini launchpad-bar">
              <div class="progress-fill-mini lp-fill" :style="{ width: `${lpStore.totalProgress}%` }"></div>
            </div>
            <span class="progress-text">{{ lpStore.completedChapters }}/4 章</span>
          </div>
          <div class="subject-tags">
            <span class="tag">MIDI</span>
            <span class="tag">Ableton Live</span>
            <span class="tag">DJ</span>
          </div>
          <div class="card-action">开始学习 →</div>
        </div>

        <!-- N2词汇 -->
        <div class="subject-card n2vocab" @click="$router.push('/japanese/n2vocab')">
          <div class="card-glow n2-glow"></div>
          <div class="card-header">
            <div class="subject-icon">📖</div>
            <div class="subject-status">
              <span class="status-badge" :class="n2StatusClass">{{ n2StatusText }}</span>
            </div>
          </div>
          <h3 class="subject-title">N2核心词汇</h3>
          <p class="subject-desc">787个JLPT N2核心词，15天计划，闪卡+测验+间隔重复，快速记忆</p>
          <div class="subject-progress">
            <div class="progress-bar-mini n2-bar">
              <div class="progress-fill-mini n2-fill" :style="{ width: `${n2Store.progressPercent}%` }"></div>
            </div>
            <span class="progress-text">{{ n2Store.masteredCount }}/{{ n2Store.totalWords }} 词</span>
          </div>
          <div class="subject-tags">
            <span class="tag">JLPT</span>
            <span class="tag">N2</span>
            <span class="tag">间隔重复</span>
          </div>
          <div class="card-action">开始学习 →</div>
        </div>

        <!-- 架子鼓 -->
        <div class="subject-card drums" @click="$router.push('/drums')">
          <div class="card-glow drums-glow"></div>
          <div class="card-header">
            <div class="subject-icon">🥁</div>
            <div class="subject-status">
              <span class="status-badge" :class="drumsStatusClass">{{ drumsStatusText }}</span>
            </div>
          </div>
          <h3 class="subject-title">架子鼓节奏入门</h3>
          <p class="subject-desc">系统学习16种基础节奏型，从二八到十六切十六，配合音效互动练习</p>
          <div class="subject-progress">
            <div class="progress-bar-mini drums-bar">
              <div class="progress-fill-mini drums-fill" :style="{ width: `${drumsStore.progressPercent}%` }"></div>
            </div>
            <span class="progress-text">{{ drumsStore.completedCount }}/16 节奏</span>
          </div>
          <div class="subject-tags">
            <span class="tag">节奏型</span>
            <span class="tag">音符</span>
            <span class="tag">Web Audio</span>
          </div>
          <div class="card-action">开始学习 →</div>
        </div>
      </div>
    </section>

    <!-- 总体统计 -->
    <section class="stats-section">
      <h2 class="section-title">📊 学习统计</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📖</div>
          <div class="stat-value">{{ totalSubjects }}</div>
          <div class="stat-label">学习科目</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-value">{{ totalCompleted }}</div>
          <div class="stat-label">完成单元</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-value">{{ jpStore.streak }}</div>
          <div class="stat-label">连续学习天数</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-value">{{ totalScore }}%</div>
          <div class="stat-label">平均测验分数</div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { progress as jpStore } from '../stores/progress.js'
import { useLaunchpadStore } from '../stores/launchpadProgress.js'
import { drumsProgress as drumsStore } from '../stores/drumsProgress.js'
import { n2Store } from '../stores/n2Progress.js'

const lpStore = useLaunchpadStore()

// 日语进度
const jpProgress = computed(() =>
  Math.round((jpStore.completedLessons.length / 10) * 100)
)

// Launchpad 状态
const lpStatusClass = computed(() => {
  if (lpStore.completedChapters === 4) return 'completed'
  if (lpStore.completedChapters > 0) return 'active'
  return 'not-started'
})

const lpStatusText = computed(() => {
  if (lpStore.completedChapters === 4) return '已完成'
  if (lpStore.completedChapters > 0) return '学习中'
  return '未开始'
})

// N2词汇状态
const n2StatusClass = computed(() => {
  if (n2Store.masteredCount >= n2Store.totalWords) return 'completed'
  if (n2Store.seenCount > 0) return 'active'
  return 'not-started'
})

const n2StatusText = computed(() => {
  if (n2Store.masteredCount >= n2Store.totalWords) return '已完成'
  if (n2Store.seenCount > 0) return '学习中'
  return '未开始'
})

// 架子鼓状态
const drumsStatusClass = computed(() => {
  if (drumsStore.completedCount === 16) return 'completed'
  if (drumsStore.completedCount > 0) return 'active'
  return 'not-started'
})

const drumsStatusText = computed(() => {
  if (drumsStore.completedCount === 16) return '已完成'
  if (drumsStore.completedCount > 0) return '学习中'
  return '未开始'
})

// 总统计
const totalSubjects = computed(() => 4)

const totalCompleted = computed(() =>
  jpStore.completedLessons.length + lpStore.completedChapters + drumsStore.completedCount
)

const totalScore = computed(() => {
  const scores = []
  Object.values(jpStore.quizScores).forEach(s => { if (s) scores.push(s) })
  Object.values(lpStore.quizScores).forEach(s => { if (s !== null) scores.push(s) })
  if (scores.length === 0) return 0
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
})
</script>

<style scoped>
.platform-home {
  display: flex;
  flex-direction: column;
  gap: 48px;
}

/* 英雄区 */
.hero {
  position: relative;
  border-radius: 24px;
  padding: 64px 48px;
  overflow: hidden;
  background: #0a0a0f;
  border: 1px solid #1f2937;
  min-height: 240px;
  display: flex;
  align-items: center;
}

.hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.3;
}

.orb1 {
  width: 300px;
  height: 300px;
  background: #8b5cf6;
  top: -100px;
  right: -50px;
  animation: orbFloat 8s ease-in-out infinite;
}

.orb2 {
  width: 200px;
  height: 200px;
  background: #06b6d4;
  bottom: -80px;
  left: 20%;
  animation: orbFloat 10s ease-in-out infinite reverse;
}

.orb3 {
  width: 150px;
  height: 150px;
  background: #ec4899;
  top: 20px;
  left: -40px;
  animation: orbFloat 12s ease-in-out infinite;
}

@keyframes orbFloat {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(20px, -20px) scale(1.05); }
  66% { transform: translate(-10px, 15px) scale(0.95); }
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(139, 92, 246, 0.15);
  border: 1px solid rgba(139, 92, 246, 0.3);
  color: #c4b5fd;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 20px;
}

.hero-title {
  font-size: 48px;
  font-weight: 900;
  color: #f1f5f9;
  line-height: 1.2;
  margin-bottom: 16px;
}

.gradient-text {
  background: linear-gradient(135deg, #8b5cf6, #06b6d4, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  background-size: 200% 200%;
  animation: gradientShift 4s ease infinite;
}

@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.hero-desc {
  font-size: 16px;
  color: #64748b;
  line-height: 1.6;
  max-width: 500px;
}

/* 学科卡片 */
.section-title {
  font-size: 22px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 20px;
}

.subjects-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.subject-card {
  background: #12121a;
  border-radius: 20px;
  padding: 28px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid #1f2937;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.subject-card:not(.coming-soon):hover {
  transform: translateY(-6px);
  border-color: #374151;
  box-shadow: 0 12px 40px rgba(0,0,0,0.4);
}

.subject-card.coming-soon {
  cursor: default;
  opacity: 0.5;
  border-style: dashed;
}

/* 发光效果 */
.card-glow {
  position: absolute;
  top: -40px;
  right: -40px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(232, 93, 154, 0.15);
  filter: blur(30px);
  pointer-events: none;
}

.launchpad-glow {
  background: rgba(139, 92, 246, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.subject-icon {
  font-size: 40px;
}

.status-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
  background: #1f2937;
  color: #475569;
}

.status-badge.active {
  background: rgba(139, 92, 246, 0.15);
  color: #8b5cf6;
}

.status-badge.completed {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.status-badge.not-started {
  background: #1f2937;
  color: #475569;
}

.subject-title {
  font-size: 20px;
  font-weight: 700;
  color: #f1f5f9;
}

.subject-desc {
  font-size: 13px;
  color: #64748b;
  line-height: 1.6;
  flex: 1;
}

/* 进度条 */
.subject-progress {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-bar-mini {
  flex: 1;
  height: 6px;
  background: #1f2937;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill-mini {
  height: 100%;
  background: linear-gradient(90deg, #e85d9a, #7c3aed);
  border-radius: 3px;
  transition: width 0.6s ease;
}

.lp-fill {
  background: linear-gradient(90deg, #8b5cf6, #06b6d4);
}

.progress-text {
  font-size: 12px;
  color: #475569;
  white-space: nowrap;
}

/* 标签 */
.subject-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag {
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 20px;
  background: #1f2937;
  color: #64748b;
}

.card-action {
  font-size: 13px;
  font-weight: 600;
  color: #8b5cf6;
  transition: color 0.2s;
}

.subject-card:hover .card-action {
  color: #c4b5fd;
}

.coming-soon-hint {
  font-size: 13px;
  color: #374151;
  font-style: italic;
}

.drums-glow {
  background: rgba(249, 115, 22, 0.2);
}

.drums-fill {
  background: linear-gradient(90deg, #f97316, #ef4444);
}

.n2-glow {
  background: rgba(16, 185, 129, 0.2);
}

.n2-fill {
  background: linear-gradient(90deg, #10b981, #059669);
}

/* 统计 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: #12121a;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  border: 1px solid #1f2937;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-icon {
  font-size: 32px;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 36px;
  font-weight: 900;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
  margin-bottom: 6px;
}

.stat-label {
  font-size: 13px;
  color: #475569;
}

@media (max-width: 768px) {
  .hero { padding: 40px 24px; }
  .hero-title { font-size: 32px; }
  .subjects-grid { grid-template-columns: repeat(2, 1fr); }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
