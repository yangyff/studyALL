<template>
  <div class="n2-home">
    <!-- 头部 -->
    <section class="n2-hero">
      <div class="hero-badge">📖 JLPT N2 核心词汇</div>
      <h1 class="hero-title">15天攻克 <span class="grad">N2词汇</span></h1>
      <p class="hero-desc">
        787个核心词，每天约53个，配合闪卡+测验+间隔重复，系统记忆
      </p>
      <div class="hero-stats">
        <div class="hs">
          <div class="hs-val">{{ store.seenCount }}</div>
          <div class="hs-lab">已接触</div>
        </div>
        <div class="hs">
          <div class="hs-val">{{ store.masteredCount }}</div>
          <div class="hs-lab">已掌握</div>
        </div>
        <div class="hs">
          <div class="hs-val">{{ store.completedDays.length }}</div>
          <div class="hs-lab">完成天数</div>
        </div>
        <div class="hs">
          <div class="hs-val">{{ store.progressPercent }}%</div>
          <div class="hs-lab">掌握进度</div>
        </div>
      </div>
      <div class="hero-progress">
        <div class="hp-bar">
          <div class="hp-fill" :style="{ width: store.progressPercent + '%' }"></div>
        </div>
        <span class="hp-txt">{{ store.masteredCount }} / {{ store.totalWords }} 词</span>
      </div>
    </section>

    <!-- 15天计划 -->
    <section class="plan-section">
      <h2 class="sec-title">📅 15天学习计划</h2>
      <div class="plan-grid">
        <div
          v-for="plan in dayPlan"
          :key="plan.day"
          class="day-card"
          :class="{
            'completed': store.isDayCompleted(plan.day),
            'active': activeDayCard === plan.day,
            'locked': !store.isDayUnlocked(plan.day)
          }"
          @click="clickDay(plan.day)"
        >
          <div class="dc-head">
            <span class="dc-day">Day {{ plan.day }}</span>
            <span class="dc-status">
              <span v-if="store.isDayCompleted(plan.day)" class="tag-done">✓</span>
              <span v-else-if="!store.isDayUnlocked(plan.day)" class="tag-lock">🔒</span>
              <span v-else class="tag-go">→</span>
            </span>
          </div>
          <div class="dc-count">{{ plan.words.length }} 词</div>
          <div class="dc-preview">{{ plan.words.slice(0, 3).map(w => w.word).join('・') }}…</div>
          <div class="dc-score" v-if="store.getQuizScore(plan.day) !== null">
            测验 {{ store.getQuizScore(plan.day) }}分
          </div>
          <div class="dc-actions" v-if="store.isDayUnlocked(plan.day)">
            <button class="btn-flash" @click.stop="goStudy(plan.day)">
              🃏 闪卡
            </button>
            <button class="btn-quiz" @click.stop="goQuiz(plan.day)" v-if="store.isDayCompleted(plan.day)">
              📝 测验
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 复习区 -->
    <section class="review-section" v-if="dueCount > 0">
      <h2 class="sec-title">🔄 待复习词汇</h2>
      <div class="review-banner">
        <div class="rb-info">
          <span class="rb-count">{{ dueCount }}</span> 个词汇到期复习
        </div>
        <button class="rb-btn" @click="goReview">开始复习</button>
      </div>
    </section>

    <!-- 如何学 -->
    <section class="how-section">
      <h2 class="sec-title">✨ 学习方法</h2>
      <div class="how-grid">
        <div class="how-card">
          <div class="how-icon">🃏</div>
          <h3>闪卡记忆</h3>
          <p>看词猜意思，翻转确认，标记"记住/模糊/忘了"</p>
        </div>
        <div class="how-card">
          <div class="how-icon">📝</div>
          <h3>测验强化</h3>
          <p>每天完成闪卡后解锁测验，4选1选出正确含义</p>
        </div>
        <div class="how-card">
          <div class="how-icon">🔄</div>
          <h3>间隔重复</h3>
          <p>Leitner记忆盒：记住→推迟复习，忘了→更早回来</p>
        </div>
        <div class="how-card">
          <div class="how-icon">🔊</div>
          <h3>发音朗读</h3>
          <p>每个单词都可以点击听日语发音，建立听觉记忆</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { n2Store as store } from '../../stores/n2Progress.js'
import { dayPlan } from '../../data/n2words.js'

const router = useRouter()

const activeDayCard = computed(() => {
  const first = dayPlan.find(p => !store.isDayCompleted(p.day) && store.isDayUnlocked(p.day))
  return first?.day ?? null
})

const dueCount = computed(() => {
  return store.getDueWords(store.elapsedDays).length
})

function clickDay(day) {
  if (!store.isDayUnlocked(day)) return
  goStudy(day)
}

function goStudy(day) {
  router.push(`/japanese/n2vocab/study/${day}`)
}

function goQuiz(day) {
  router.push(`/japanese/n2vocab/quiz/${day}`)
}

function goReview() {
  router.push('/japanese/n2vocab/review')
}
</script>

<style scoped>
.n2-home {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* Hero */
.n2-hero {
  background: linear-gradient(135deg, #fdf2f8 0%, #ede9fe 100%);
  border-radius: 24px;
  padding: 48px;
  position: relative;
  overflow: hidden;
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
  font-size: 40px;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 12px;
}

.grad {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  font-size: 15px;
  color: #6b7280;
  margin-bottom: 28px;
}

.hero-stats {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
}

.hs {
  text-align: center;
}

.hs-val {
  font-size: 32px;
  font-weight: 800;
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hs-lab {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 2px;
}

.hero-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hp-bar {
  flex: 1;
  max-width: 400px;
  height: 10px;
  background: #e9d5ff;
  border-radius: 5px;
  overflow: hidden;
}

.hp-fill {
  height: 100%;
  background: linear-gradient(90deg, #e85d9a, #7c3aed);
  border-radius: 5px;
  transition: width 0.6s ease;
}

.hp-txt {
  font-size: 13px;
  color: #6b7280;
  white-space: nowrap;
}

/* Plan grid */
.sec-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 16px;
}

.plan-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}

.day-card {
  background: white;
  border-radius: 16px;
  padding: 16px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.day-card:hover:not(.locked) {
  transform: translateY(-3px);
  border-color: #d8b4fe;
  box-shadow: 0 6px 20px rgba(124,58,237,0.15);
}

.day-card.completed {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  border-color: #86efac;
}

.day-card.active {
  border-color: #c084fc;
  box-shadow: 0 0 0 3px rgba(192,132,252,0.2);
}

.day-card.locked {
  opacity: 0.45;
  cursor: default;
}

.dc-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dc-day {
  font-size: 13px;
  font-weight: 700;
  color: #374151;
}

.tag-done { color: #10b981; font-weight: 700; }
.tag-lock { font-size: 12px; }
.tag-go { color: #7c3aed; font-weight: 700; }

.dc-count {
  font-size: 18px;
  font-weight: 800;
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.dc-preview {
  font-size: 11px;
  color: #9ca3af;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dc-score {
  font-size: 11px;
  color: #10b981;
  font-weight: 600;
}

.dc-actions {
  display: flex;
  gap: 6px;
  margin-top: 4px;
}

.btn-flash, .btn-quiz {
  flex: 1;
  padding: 5px 4px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-size: 11px;
  font-weight: 600;
  transition: all 0.15s;
}

.btn-flash {
  background: linear-gradient(135deg, #fce7f3, #ede9fe);
  color: #7c3aed;
}
.btn-flash:hover { background: linear-gradient(135deg, #e85d9a, #7c3aed); color: white; }

.btn-quiz {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  color: #065f46;
}
.btn-quiz:hover { background: linear-gradient(135deg, #10b981, #059669); color: white; }

/* Review banner */
.review-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  border-radius: 16px;
  padding: 20px 28px;
  border: 1px solid #fbbf24;
}

.rb-info {
  font-size: 15px;
  color: #78350f;
}

.rb-count {
  font-size: 28px;
  font-weight: 800;
  color: #d97706;
  margin-right: 6px;
}

.rb-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.rb-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(217,119,6,0.4); }

/* How section */
.how-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.how-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  transition: transform 0.2s;
}

.how-card:hover { transform: translateY(-4px); }

.how-icon { font-size: 36px; margin-bottom: 10px; }

.how-card h3 {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 6px;
}

.how-card p {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.5;
}

@media (max-width: 900px) {
  .plan-grid { grid-template-columns: repeat(3, 1fr); }
  .how-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 600px) {
  .n2-hero { padding: 28px 20px; }
  .hero-title { font-size: 28px; }
  .hero-stats { gap: 16px; }
  .plan-grid { grid-template-columns: repeat(2, 1fr); }
  .how-grid { grid-template-columns: 1fr 1fr; }
}
</style>
