<template>
  <div id="app" :class="{ 'dark-theme': isDarkRoute }">
    <nav class="navbar" :class="{ 'navbar-dark': isDarkRoute }">
      <!-- Logo / 品牌 -->
      <div class="nav-brand" @click="$router.push('/')">
        <span class="logo">{{ isDarkRoute ? '🎹' : '📚' }}</span>
        <div class="brand-texts">
          <span class="brand-text">Study Space</span>
          <span class="brand-sub">个人学习平台</span>
        </div>
      </div>

      <!-- 导航链接 -->
      <div class="nav-links">
        <router-link to="/" class="nav-link" exact-active-class="nav-active">
          🏠 首页
        </router-link>

        <!-- 日语学习 -->
        <div class="nav-group">
          <span class="nav-group-label">🌸 日语</span>
          <div class="nav-dropdown">
            <router-link to="/japanese/lessons" class="nav-link">课程列表</router-link>
            <router-link to="/japanese/overview" class="nav-link">五十音表</router-link>
            <router-link to="/japanese/kana-tracing" class="nav-link">✍️ 临摹练习</router-link>
            <router-link to="/japanese/n2vocab" class="nav-link">📖 N2词汇</router-link>
          </div>
        </div>

        <!-- Launchpad X -->
        <div class="nav-group">
          <span class="nav-group-label">🎹 Launchpad X</span>
          <div class="nav-dropdown">
            <router-link to="/launchpad" class="nav-link">课程列表</router-link>
            <router-link to="/launchpad/certificate" class="nav-link">我的证书</router-link>
          </div>
        </div>

        <!-- 架子鼓 -->
        <div class="nav-group">
          <span class="nav-group-label">🥁 架子鼓</span>
          <div class="nav-dropdown">
            <router-link to="/drums" class="nav-link">节奏入门</router-link>
          </div>
        </div>

      </div>

      <!-- 右侧状态 -->
      <div class="nav-right">
        <div class="nav-streak" v-if="jpProgress.streak > 0">
          <span>🔥</span>
          <span class="streak-num">{{ jpProgress.streak }}天</span>
        </div>
        <div class="nav-lp-progress" v-if="lpStore.completedChapters > 0">
          <span>🎹</span>
          <span class="lp-num">{{ lpStore.completedChapters }}/4</span>
        </div>
      </div>
    </nav>

    <main class="main-content" :class="{ 'main-dark': isDarkRoute }">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { progress as jpProgress } from './stores/progress.js'
import { useLaunchpadStore } from './stores/launchpadProgress.js'

const route = useRoute()
const lpStore = useLaunchpadStore()

// 判断是否在 Launchpad 相关路由（使用暗色主题）
const isDarkRoute = computed(() =>
  route.path.startsWith('/launchpad') || route.path === '/'
)

// 同步 body 背景色
watch(isDarkRoute, (dark) => {
  document.body.style.background = dark ? '#0a0a0f' : '#fdf2f8'
  document.body.style.color = dark ? '#f1f5f9' : '#1f2937'
}, { immediate: true })
</script>

<style>
/* ===== 全局重置 ===== */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* ===== 亮色主题变量（日语） ===== */
:root {
  --primary: #e85d9a;
  --primary-light: #f9a8d4;
  --primary-dark: #be185d;
  --secondary: #7c3aed;
  --accent: #f59e0b;
  --success: #10b981;
  --danger: #ef4444;
  --bg: #fdf2f8;
  --bg-card: #ffffff;
  --text: #1f2937;
  --text-light: #6b7280;
  --border: #f3e8ff;
  --shadow: 0 4px 20px rgba(232, 93, 154, 0.15);
  --radius: 16px;

  /* 暗色主题变量（Launchpad） */
  --dark-bg: #0a0a0f;
  --dark-card: #12121a;
  --dark-border: #1f2937;
  --dark-text: #f1f5f9;
  --dark-text-muted: #64748b;
  --accent-purple: #8b5cf6;
  --accent-cyan: #06b6d4;
  --accent-pink: #ec4899;
}

body {
  font-family: 'Inter', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  transition: background 0.3s, color 0.3s;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  transition: background 0.3s;
}

#app.dark-theme {
  background: var(--dark-bg);
  color: var(--dark-text);
}

/* ===== 导航栏 ===== */
.navbar {
  background: linear-gradient(135deg, #e85d9a 0%, #7c3aed 100%);
  padding: 0 24px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 20px rgba(124, 58, 237, 0.3);
  position: sticky;
  top: 0;
  z-index: 100;
  transition: all 0.3s;
}

/* 暗色导航 */
.navbar.navbar-dark {
  background: rgba(10, 10, 15, 0.95);
  border-bottom: 1px solid #1f2937;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
}

/* 品牌 */
.nav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  text-decoration: none;
  flex-shrink: 0;
}

.logo {
  font-size: 24px;
}

.brand-texts {
  display: flex;
  flex-direction: column;
}

.brand-text {
  font-size: 16px;
  font-weight: 700;
  color: white;
  line-height: 1.2;
}

.navbar-dark .brand-text {
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.brand-sub {
  font-size: 10px;
  color: rgba(255,255,255,0.6);
  line-height: 1;
}

.navbar-dark .brand-sub {
  color: #475569;
}

/* 导航链接 */
.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  justify-content: center;
}

.nav-link {
  color: rgba(255,255,255,0.85);
  text-decoration: none;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s;
  white-space: nowrap;
}

.navbar-dark .nav-link {
  color: #64748b;
}

.nav-link:hover,
.nav-link.router-link-active,
.nav-link.nav-active {
  background: rgba(255,255,255,0.2);
  color: white;
}

.navbar-dark .nav-link:hover,
.navbar-dark .nav-link.router-link-active {
  background: rgba(139, 92, 246, 0.15);
  color: #c4b5fd;
}

/* 导航分组（下拉） */
.nav-group {
  position: relative;
}

.nav-group-label {
  color: rgba(255,255,255,0.85);
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: block;
  white-space: nowrap;
}

.navbar-dark .nav-group-label {
  color: #64748b;
}

.nav-group:hover .nav-group-label {
  background: rgba(255,255,255,0.2);
  color: white;
}

.navbar-dark .nav-group:hover .nav-group-label {
  background: rgba(139, 92, 246, 0.15);
  color: #c4b5fd;
}

.nav-dropdown {
  display: none;
  position: absolute;
  top: calc(100%);
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.15);
  min-width: 140px;
  z-index: 200;
}

.navbar-dark .nav-dropdown {
  background: #12121a;
  border: 1px solid #1f2937;
  box-shadow: 0 8px 30px rgba(0,0,0,0.5);
}

.nav-group:hover .nav-dropdown {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-dropdown .nav-link {
  color: #374151;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
}

.navbar-dark .nav-dropdown .nav-link {
  color: #64748b;
}

.nav-dropdown .nav-link:hover,
.nav-dropdown .nav-link.router-link-active {
  background: #f3e8ff;
  color: #7c3aed;
}

.navbar-dark .nav-dropdown .nav-link:hover,
.navbar-dark .nav-dropdown .nav-link.router-link-active {
  background: rgba(139, 92, 246, 0.1);
  color: #c4b5fd;
}

/* 右侧状态 */
.nav-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.nav-streak,
.nav-lp-progress {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(255,255,255,0.15);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
}

.navbar-dark .nav-streak,
.navbar-dark .nav-lp-progress {
  background: rgba(139, 92, 246, 0.1);
  border: 1px solid rgba(139, 92, 246, 0.2);
}

.streak-num, .lp-num {
  color: white;
  font-weight: 700;
  font-size: 12px;
}

.navbar-dark .streak-num,
.navbar-dark .lp-num {
  color: #c4b5fd;
}

/* ===== 主内容区 ===== */
.main-content {
  flex: 1;
  padding: 28px 24px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  transition: all 0.3s;
}

.main-content.main-dark {
  /* 暗色主题下内容区不需要额外背景 */
}

/* ===== 页面切换动画 ===== */
.page-enter-active,
.page-leave-active {
  transition: all 0.25s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(16px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-16px);
}

/* ===== 通用组件样式（亮色） ===== */
.card {
  background: var(--bg-card);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 24px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.2s;
  text-decoration: none;
}

.btn-primary {
  background: linear-gradient(135deg, #e85d9a, #7c3aed);
  color: white;
  box-shadow: 0 4px 15px rgba(232, 93, 154, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(232, 93, 154, 0.5);
}

.btn-secondary {
  background: white;
  color: var(--primary);
  border: 2px solid var(--primary-light);
}

.btn-secondary:hover {
  background: var(--bg);
  transform: translateY(-2px);
}

.btn-success {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

/* 进度条 */
.progress-bar {
  height: 8px;
  background: #f3e8ff;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #e85d9a, #7c3aed);
  border-radius: 4px;
  transition: width 0.5s ease;
}

/* 徽章 */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.badge-success { background: #d1fae5; color: #065f46; }
.badge-warning { background: #fef3c7; color: #92400e; }
.badge-primary { background: #fce7f3; color: #9d174d; }

/* ===== 响应式 ===== */
@media (max-width: 768px) {
  .main-content { padding: 16px; }
  .brand-sub { display: none; }
  .nav-links { gap: 2px; }
  .nav-group-label, .nav-link { padding: 5px 8px; font-size: 12px; }
  .nav-right { display: none; }
}
</style>
