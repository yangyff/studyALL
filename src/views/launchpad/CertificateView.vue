<template>
  <div class="certificate-view">
    <!-- 未通过时的提示 -->
    <div v-if="!store.isAllCompleted && !store.getQuizScore(0)" class="not-ready">
      <div class="not-ready-icon">🔒</div>
      <h2>证书尚未解锁</h2>
      <p>完成所有章节并通过综合测试后，即可获得结业证书</p>
      <div class="not-ready-progress">
        <div class="np-item" v-for="c in 4" :key="c" :class="{ done: store.getChapterStatus(c) === 'completed' }">
          <span class="np-dot">{{ store.getChapterStatus(c) === 'completed' ? '✓' : c }}</span>
          <span>第 {{ c }} 章</span>
        </div>
        <div class="np-item" :class="{ done: store.getQuizScore(0) >= 60 }">
          <span class="np-dot">{{ store.getQuizScore(0) >= 60 ? '✓' : '🏆' }}</span>
          <span>综合测试</span>
        </div>
      </div>
      <router-link to="/launchpad" class="btn-go-study">去学习 →</router-link>
    </div>

    <!-- 证书内容 -->
    <div v-else class="certificate-container">
      <!-- 用户名输入 -->
      <div class="name-input-section" v-if="!showCert">
        <div class="name-icon">🎓</div>
        <h2>恭喜完成学习！</h2>
        <p>请输入你的名字，生成专属结业证书</p>
        <div class="name-input-wrap">
          <input
            v-model="inputName"
            type="text"
            placeholder="输入你的名字..."
            class="name-input"
            maxlength="20"
            @keyup.enter="generateCert"
          />
          <button class="btn-generate" @click="generateCert" :disabled="!inputName.trim()">
            生成证书 ✨
          </button>
        </div>
      </div>

      <!-- 证书卡片 -->
      <div v-if="showCert" class="cert-wrapper">
        <div class="cert-card" ref="certCard">
          <!-- RGB 发光边框 -->
          <div class="cert-border-glow"></div>

          <!-- 证书内容 -->
          <div class="cert-inner">
            <!-- 顶部装饰 -->
            <div class="cert-top-deco">
              <div class="deco-line"></div>
              <div class="deco-icon">🎹</div>
              <div class="deco-line"></div>
            </div>

            <!-- 标题 -->
            <div class="cert-subtitle">结业证书</div>
            <div class="cert-title">CERTIFICATE OF COMPLETION</div>

            <!-- 颁发说明 -->
            <div class="cert-body">
              <p class="cert-present">此证书颁发给</p>
              <div class="cert-name">{{ store.userName }}</div>
              <p class="cert-course">
                已成功完成
                <strong>Launchpad X 完全指南</strong>
                全部课程学习
              </p>
              <p class="cert-desc">
                包含认识 Launchpad X、四种模式详解、配合 Ableton Live、DJ 实战技巧四个章节，
                并通过综合测试，成绩优异。
              </p>
            </div>

            <!-- 分数和日期 -->
            <div class="cert-stats">
              <div class="cert-stat">
                <div class="stat-val">{{ store.getQuizScore(0) || finalScore }}</div>
                <div class="stat-lbl">综合测试得分</div>
              </div>
              <div class="cert-divider"></div>
              <div class="cert-stat">
                <div class="stat-val">4</div>
                <div class="stat-lbl">完成章节数</div>
              </div>
              <div class="cert-divider"></div>
              <div class="cert-stat">
                <div class="stat-val">{{ completedDate }}</div>
                <div class="stat-lbl">完成日期</div>
              </div>
            </div>

            <!-- 底部装饰 -->
            <div class="cert-bottom">
              <div class="cert-seal">
                <div class="seal-inner">
                  <div class="seal-text">NOVATION</div>
                  <div class="seal-sub">LAUNCHPAD X</div>
                </div>
              </div>
              <div class="cert-signature">
                <div class="sig-line"></div>
                <div class="sig-name">Study Platform</div>
              </div>
            </div>

            <!-- 底部装饰线 -->
            <div class="cert-bottom-deco">
              <div class="deco-line"></div>
              <div class="deco-stars">★ ★ ★</div>
              <div class="deco-line"></div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="cert-actions">
          <button class="btn-edit-name" @click="showCert = false">✏️ 修改名字</button>
          <button class="btn-share" @click="shareCert">📸 截图保存</button>
          <router-link to="/launchpad" class="btn-back-course">返回课程</router-link>
        </div>

        <!-- 烟花动画 -->
        <div class="fireworks" v-if="showFireworks">
          <div v-for="i in 12" :key="i" class="firework" :style="getFireworkStyle(i)"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLaunchpadStore } from '../../stores/launchpadProgress.js'

const store = useLaunchpadStore()
const inputName = ref(store.userName || '')
const showCert = ref(false)
const showFireworks = ref(false)
const certCard = ref(null)

const finalScore = computed(() => {
  const scores = Object.values(store.quizScores).filter(s => s !== null)
  if (scores.length === 0) return 0
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
})

const completedDate = computed(() => {
  if (store.completedAt) {
    return new Date(store.completedAt).toLocaleDateString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit'
    })
  }
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit'
  })
})

function generateCert() {
  if (!inputName.value.trim()) return
  store.userName = inputName.value.trim()
  showCert.value = true
  // 触发烟花
  showFireworks.value = true
  setTimeout(() => { showFireworks.value = false }, 3000)
}

function shareCert() {
  alert('请使用系统截图功能（Mac: Cmd+Shift+4，Windows: Win+Shift+S）截取证书区域保存')
}

function getFireworkStyle(i) {
  const angle = (i / 12) * 360
  const distance = 80 + Math.random() * 60
  const x = Math.cos((angle * Math.PI) / 180) * distance
  const y = Math.sin((angle * Math.PI) / 180) * distance
  const colors = ['#8b5cf6', '#06b6d4', '#ec4899', '#eab308', '#10b981', '#f97316']
  return {
    '--tx': `${x}px`,
    '--ty': `${y}px`,
    background: colors[i % colors.length],
    animationDelay: `${(i / 12) * 0.3}s`,
  }
}

onMounted(() => {
  if (store.userName) {
    inputName.value = store.userName
  }
})
</script>

<style scoped>
.certificate-view {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px 0;
}

/* 未解锁 */
.not-ready {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 60px 24px;
  text-align: center;
}

.not-ready-icon { font-size: 64px; }

.not-ready h2 {
  font-size: 24px;
  font-weight: 700;
  color: #f1f5f9;
}

.not-ready p {
  color: #64748b;
  font-size: 15px;
}

.not-ready-progress {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.np-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  opacity: 0.5;
  transition: opacity 0.3s;
}

.np-item.done { opacity: 1; }

.np-dot {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #1f2937;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  color: #94a3b8;
  border: 2px solid #374151;
}

.np-item.done .np-dot {
  background: rgba(16, 185, 129, 0.15);
  border-color: #10b981;
  color: #10b981;
}

.np-item span:last-child {
  font-size: 12px;
  color: #64748b;
}

.btn-go-study {
  padding: 12px 32px;
  border-radius: 12px;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  color: white;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s;
}

.btn-go-study:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(139, 92, 246, 0.3);
}

/* 名字输入 */
.name-input-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 48px 24px;
  text-align: center;
}

.name-icon { font-size: 64px; }

.name-input-section h2 {
  font-size: 28px;
  font-weight: 800;
  color: #f1f5f9;
}

.name-input-section p {
  color: #64748b;
  font-size: 15px;
}

.name-input-wrap {
  display: flex;
  gap: 12px;
  width: 100%;
  max-width: 400px;
}

.name-input {
  flex: 1;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid #374151;
  background: #12121a;
  color: #f1f5f9;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s;
}

.name-input:focus { border-color: #8b5cf6; }
.name-input::placeholder { color: #475569; }

.btn-generate {
  padding: 12px 20px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  color: white;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-generate:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-generate:not(:disabled):hover {
  transform: scale(1.05);
}

/* 证书容器 */
.cert-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  position: relative;
}

/* 证书卡片 */
.cert-card {
  width: 100%;
  max-width: 680px;
  background: #0a0a0f;
  border-radius: 24px;
  position: relative;
  overflow: hidden;
  padding: 3px;
}

/* RGB 发光边框 */
.cert-border-glow {
  position: absolute;
  inset: 0;
  border-radius: 24px;
  background: linear-gradient(
    135deg,
    #8b5cf6, #06b6d4, #ec4899, #eab308, #10b981, #8b5cf6
  );
  background-size: 300% 300%;
  animation: borderRotate 4s linear infinite;
  z-index: 0;
}

@keyframes borderRotate {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.cert-inner {
  position: relative;
  z-index: 1;
  background: #0d0d14;
  border-radius: 22px;
  padding: 40px 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

/* 顶部装饰 */
.cert-top-deco {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.deco-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, #374151, transparent);
}

.deco-icon { font-size: 28px; }

/* 标题 */
.cert-subtitle {
  font-size: 13px;
  letter-spacing: 0.3em;
  color: #475569;
  text-transform: uppercase;
}

.cert-title {
  font-size: 11px;
  letter-spacing: 0.4em;
  color: #374151;
  text-transform: uppercase;
}

/* 证书主体 */
.cert-body {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.cert-present {
  font-size: 14px;
  color: #64748b;
}

.cert-name {
  font-size: 36px;
  font-weight: 800;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  padding: 4px 0;
  letter-spacing: 0.05em;
}

.cert-course {
  font-size: 15px;
  color: #94a3b8;
  line-height: 1.6;
}

.cert-course strong {
  color: #f1f5f9;
}

.cert-desc {
  font-size: 12px;
  color: #475569;
  line-height: 1.7;
  max-width: 480px;
  text-align: center;
}

/* 统计 */
.cert-stats {
  display: flex;
  align-items: center;
  gap: 24px;
  background: #12121a;
  border-radius: 14px;
  padding: 16px 32px;
  border: 1px solid #1f2937;
  width: 100%;
  justify-content: center;
}

.cert-stat {
  text-align: center;
}

.stat-val {
  font-size: 22px;
  font-weight: 800;
  color: #f1f5f9;
  margin-bottom: 4px;
}

.stat-lbl {
  font-size: 11px;
  color: #475569;
}

.cert-divider {
  width: 1px;
  height: 40px;
  background: #1f2937;
}

/* 底部 */
.cert-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  width: 100%;
  padding: 0 16px;
}

.cert-seal {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 2px solid #374151;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(139, 92, 246, 0.05);
}

.seal-inner {
  text-align: center;
}

.seal-text {
  font-size: 8px;
  font-weight: 800;
  color: #8b5cf6;
  letter-spacing: 0.1em;
}

.seal-sub {
  font-size: 6px;
  color: #475569;
  letter-spacing: 0.05em;
}

.cert-signature {
  text-align: center;
}

.sig-line {
  width: 120px;
  height: 1px;
  background: #374151;
  margin-bottom: 6px;
}

.sig-name {
  font-size: 11px;
  color: #475569;
}

/* 底部装饰 */
.cert-bottom-deco {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.deco-stars {
  font-size: 12px;
  color: #374151;
  letter-spacing: 0.3em;
  white-space: nowrap;
}

/* 操作按钮 */
.cert-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.btn-edit-name, .btn-share {
  padding: 10px 20px;
  border-radius: 10px;
  border: 1px solid #374151;
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-edit-name:hover { border-color: #8b5cf6; color: #c4b5fd; }
.btn-share:hover { border-color: #06b6d4; color: #67e8f9; }

.btn-back-course {
  padding: 10px 20px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  color: white;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
}

.btn-back-course:hover {
  transform: scale(1.05);
}

/* 烟花 */
.fireworks {
  position: fixed;
  top: 50%;
  left: 50%;
  pointer-events: none;
  z-index: 100;
}

.firework {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: firework-fly 1s ease-out forwards;
}

@keyframes firework-fly {
  0% { transform: translate(0, 0) scale(1); opacity: 1; }
  100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
}

@media (max-width: 768px) {
  .cert-inner { padding: 28px 20px; }
  .cert-name { font-size: 28px; }
  .cert-stats { flex-direction: column; gap: 12px; }
  .cert-divider { width: 40px; height: 1px; }
  .cert-bottom { flex-direction: column; align-items: center; gap: 16px; }
}
</style>
