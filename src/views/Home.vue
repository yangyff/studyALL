<template>
  <div class="home">
    <!-- 英雄区域 -->
    <section class="hero">
      <div class="hero-content">
        <div class="hero-badge">🎯 目标：JLPT N2</div>
        <h1 class="hero-title">
          开始你的<br>
          <span class="gradient-text">日语学习</span>之旅
        </h1>
        <p class="hero-desc">
          从五十音开始，循序渐进，每天10课，轻松掌握日语基础
        </p>
        <div class="hero-actions">
          <router-link to="/japanese/lessons" class="btn btn-primary">
            🚀 开始学习
          </router-link>
          <router-link to="/japanese/overview" class="btn btn-secondary">
            📋 五十音总览
          </router-link>
        </div>
      </div>
      <div class="hero-visual">
        <div class="floating-chars">
          <span v-for="(char, i) in floatingChars" :key="i"
            class="float-char"
            :style="{ animationDelay: `${i * 0.3}s`, left: `${char.x}%`, top: `${char.y}%` }">
            {{ char.text }}
          </span>
        </div>
      </div>
    </section>

    <!-- 学习进度 -->
    <section class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📚</div>
          <div class="stat-value">{{ progress.completedLessons.length }}</div>
          <div class="stat-label">已完成课程</div>
          <div class="progress-bar" style="margin-top:8px">
            <div class="progress-fill" :style="{ width: `${(progress.completedLessons.length / 10) * 100}%` }"></div>
          </div>
          <div class="stat-sub">共10课</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-value">{{ progress.streak }}</div>
          <div class="stat-label">连续学习天数</div>
          <div class="stat-sub">坚持就是胜利！</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⭐</div>
          <div class="stat-value">{{ totalMastered }}</div>
          <div class="stat-label">已掌握假名</div>
          <div class="stat-sub">共50个基础假名</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-value">{{ avgScore }}%</div>
          <div class="stat-label">平均测验分数</div>
          <div class="stat-sub">继续加油！</div>
        </div>
      </div>
    </section>

    <!-- 今日推荐课程 -->
    <section class="today-section">
      <h2 class="section-title">📅 今日推荐</h2>
      <div class="today-lessons">
        <div
          v-for="lesson in todayLessons"
          :key="lesson.id"
          class="lesson-card"
          :class="{ completed: isCompleted(lesson.id) }"
          @click="$router.push(`/japanese/lesson/${lesson.id}`)"
        >
          <div class="lesson-num">第{{ lesson.id }}课</div>
          <div class="lesson-title">{{ lesson.title }}</div>
          <div class="lesson-chars">
            <span v-for="char in lesson.characters.slice(0,3)" :key="char.romaji" class="preview-char">
              {{ char.hiragana }}
            </span>
            <span class="preview-more">+{{ lesson.characters.length - 3 }}</span>
          </div>
          <div class="lesson-status">
            <span v-if="isCompleted(lesson.id)" class="badge badge-success">✓ 已完成</span>
            <span v-else class="badge badge-primary">→ 去学习</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 学习方法介绍 -->
    <section class="features-section">
      <h2 class="section-title">✨ 学习特色</h2>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🃏</div>
          <h3>翻转记忆卡片</h3>
          <p>通过翻转卡片的方式，加深对假名的记忆，寓教于乐</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔊</div>
          <h3>真实发音朗读</h3>
          <p>点击即可听到标准日语发音，帮助建立正确的语音记忆</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📝</div>
          <h3>即时测验练习</h3>
          <p>每课学完后立即测验，巩固记忆，查漏补缺</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <h3>学习进度追踪</h3>
          <p>记录每天的学习情况，保持学习动力，养成好习惯</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { progress, isLessonCompleted, getLessonScore } from '../stores/progress.js'
import { lessons } from '../data/hiragana.js'

const floatingChars = [
  { text: 'あ', x: 10, y: 20 },
  { text: 'い', x: 25, y: 60 },
  { text: 'う', x: 50, y: 15 },
  { text: 'え', x: 70, y: 50 },
  { text: 'お', x: 85, y: 25 },
  { text: 'か', x: 40, y: 75 },
  { text: 'き', x: 60, y: 80 },
  { text: 'ア', x: 15, y: 85 },
  { text: 'イ', x: 80, y: 70 },
]

const todayLessons = computed(() => {
  // 找到第一个未完成的课程，推荐接下来的课程
  const firstIncomplete = lessons.findIndex(l => !isLessonCompleted(l.id))
  const startIdx = firstIncomplete === -1 ? 0 : firstIncomplete
  return lessons.slice(startIdx, startIdx + 3)
})

const totalMastered = computed(() => {
  return progress.completedLessons.length * 5
})

const avgScore = computed(() => {
  const scores = Object.values(progress.quizScores)
  if (scores.length === 0) return 0
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
})

function isCompleted(id) {
  return isLessonCompleted(id)
}
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 英雄区域 */
.hero {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: center;
  background: linear-gradient(135deg, #fdf2f8 0%, #f3e8ff 100%);
  border-radius: 24px;
  padding: 48px;
  position: relative;
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(232,93,154,0.1) 0%, transparent 70%);
  border-radius: 50%;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #fce7f3, #ede9fe);
  color: #7c3aed;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 16px;
}

.hero-title {
  font-size: 42px;
  font-weight: 800;
  line-height: 1.2;
  color: #1f2937;
  margin-bottom: 16px;
}

.gradient-text {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  font-size: 16px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 32px;
}

.hero-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.hero-visual {
  position: relative;
  height: 280px;
}

.floating-chars {
  position: relative;
  width: 100%;
  height: 100%;
}

.float-char {
  position: absolute;
  font-size: 36px;
  font-weight: 700;
  color: var(--primary);
  opacity: 0.6;
  animation: float 4s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.6; }
  50% { transform: translateY(-20px) rotate(5deg); opacity: 1; }
}

/* 统计区域 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(232, 93, 154, 0.1);
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 36px;
  font-weight: 800;
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin: 4px 0;
}

.stat-sub {
  font-size: 11px;
  color: #9ca3af;
  margin-top: 4px;
}

/* 今日推荐 */
.section-title {
  font-size: 22px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 20px;
}

.today-lessons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.lesson-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

.lesson-card:hover {
  border-color: var(--primary-light);
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(232, 93, 154, 0.2);
}

.lesson-card.completed {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  border-color: #86efac;
}

.lesson-num {
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 4px;
}

.lesson-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 12px;
}

.lesson-chars {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.preview-char {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary);
  background: #fce7f3;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.preview-more {
  font-size: 12px;
  color: #9ca3af;
  display: flex;
  align-items: center;
}

/* 特色功能 */
.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.feature-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  transition: transform 0.2s;
}

.feature-card:hover {
  transform: translateY(-4px);
}

.feature-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.feature-card h3 {
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
}

.feature-card p {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
}

/* 响应式 */
@media (max-width: 768px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 32px 24px;
  }
  .hero-visual { display: none; }
  .hero-title { font-size: 32px; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
  .today-lessons { grid-template-columns: 1fr; }
  .features-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
