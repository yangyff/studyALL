<template>
  <div class="chapter-view" v-if="chapter">
    <!-- 顶部导航 -->
    <div class="chapter-nav-top">
      <router-link to="/launchpad" class="back-link">← 返回课程列表</router-link>
      <div class="chapter-progress-mini">
        <span v-for="c in 4" :key="c"
          class="progress-dot"
          :class="{
            active: c === chapter.id,
            done: store.getChapterStatus(c) === 'completed'
          }"
        ></span>
      </div>
    </div>

    <!-- 章节标题区 -->
    <div class="chapter-hero" :style="{ borderColor: chapter.color + '40' }">
      <div class="chapter-hero-left">
        <div class="chapter-badge" :style="{ background: chapter.color + '20', color: chapter.color }">
          第 {{ chapter.id }} 章 · {{ chapter.duration }}
        </div>
        <h1 class="chapter-title">
          <span class="chapter-icon-inline">{{ chapter.icon }}</span>
          {{ chapter.title }}
        </h1>
        <p class="chapter-desc">{{ chapter.description }}</p>
      </div>
      <div class="chapter-hero-right">
        <div class="chapter-toc">
          <div class="toc-title">本章目录</div>
          <a
            v-for="section in chapter.sections"
            :key="section.id"
            :href="`#section-${section.id}`"
            class="toc-item"
            :class="{ active: activeSection === section.id }"
            @click.prevent="scrollToSection(section.id)"
          >{{ section.title }}</a>
        </div>
      </div>
    </div>

    <!-- 章节内容 -->
    <div class="chapter-content">
      <div
        v-for="section in chapter.sections"
        :key="section.id"
        :id="`section-${section.id}`"
        class="section-block"
      >
        <h2 class="section-title">{{ section.title }}</h2>

        <!-- 文字内容 -->
        <div v-if="section.type === 'text'" class="section-text">
          <div v-html="renderMarkdown(section.content)"></div>
        </div>

        <!-- 模拟器 -->
        <div v-else-if="section.type === 'simulator'" class="section-simulator">
          <p class="simulator-intro">{{ section.content }}</p>
          <LaunchpadSimulator
            :simulatorMode="section.simulatorMode"
            :showModeTabs="section.simulatorMode === 'modes'"
          />
        </div>
      </div>
    </div>

    <!-- 底部操作 -->
    <div class="chapter-footer">
      <div class="footer-nav">
        <button
          v-if="prevChapter"
          class="nav-btn prev-btn"
          @click="$router.push(`/launchpad/chapter/${prevChapter.id}`)"
        >
          ← {{ prevChapter.title }}
        </button>
        <div v-else class="nav-placeholder"></div>

        <button
          class="quiz-btn"
          :style="{ background: chapter.color }"
          @click="goToQuiz"
        >
          📝 开始本章测试
        </button>

        <button
          v-if="nextChapter"
          class="nav-btn next-btn"
          @click="$router.push(`/launchpad/chapter/${nextChapter.id}`)"
        >
          {{ nextChapter.title }} →
        </button>
        <div v-else class="nav-placeholder"></div>
      </div>
    </div>
  </div>

  <!-- 404 -->
  <div v-else class="not-found">
    <p>章节不存在</p>
    <router-link to="/launchpad">返回课程列表</router-link>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getChapter, getNextChapter, getPrevChapter } from '../../data/launchpad/chapters.js'
import { useLaunchpadStore } from '../../stores/launchpadProgress.js'
import LaunchpadSimulator from '../../components/launchpad/LaunchpadSimulator.vue'

const route = useRoute()
const router = useRouter()
const store = useLaunchpadStore()

const chapter = computed(() => getChapter(route.params.id))
const nextChapter = computed(() => getNextChapter(route.params.id))
const prevChapter = computed(() => getPrevChapter(route.params.id))
const activeSection = ref('')

// 标记章节为进行中
onMounted(() => {
  if (chapter.value) {
    store.startChapter(chapter.value.id)
    // 监听滚动，更新目录高亮
    window.addEventListener('scroll', onScroll)
    if (chapter.value.sections.length > 0) {
      activeSection.value = chapter.value.sections[0].id
    }
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

function onScroll() {
  if (!chapter.value) return
  for (const section of chapter.value.sections) {
    const el = document.getElementById(`section-${section.id}`)
    if (el) {
      const rect = el.getBoundingClientRect()
      if (rect.top <= 120) {
        activeSection.value = section.id
      }
    }
  }
}

function scrollToSection(id) {
  const el = document.getElementById(`section-${id}`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function goToQuiz() {
  router.push(`/launchpad/quiz/${chapter.value.id}`)
}

// 简单 Markdown 渲染（支持 **bold**、• 列表、换行）
function renderMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^• (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(.+)$/gm, (line) => {
      if (line.startsWith('<') || line.trim() === '') return line
      return line
    })
    .split('\n')
    .map(line => {
      if (line.startsWith('<')) return line
      if (line.trim() === '') return '<br>'
      return line
    })
    .join('\n')
}
</script>

<style scoped>
.chapter-view {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* 顶部导航 */
.chapter-nav-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-link {
  color: #94a3b8;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.back-link:hover { color: #c4b5fd; }

.chapter-progress-mini {
  display: flex;
  gap: 8px;
}

.progress-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #1f2937;
  transition: all 0.3s;
}

.progress-dot.active {
  background: #8b5cf6;
  box-shadow: 0 0 8px rgba(139, 92, 246, 0.6);
  transform: scale(1.3);
}

.progress-dot.done {
  background: #10b981;
}

/* 章节英雄区 */
.chapter-hero {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 32px;
  background: #12121a;
  border-radius: 20px;
  padding: 32px;
  border: 1px solid #1f2937;
  align-items: start;
}

.chapter-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 12px;
}

.chapter-title {
  font-size: 32px;
  font-weight: 800;
  color: #f1f5f9;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.chapter-icon-inline {
  font-size: 36px;
}

.chapter-desc {
  font-size: 15px;
  color: #64748b;
  line-height: 1.6;
}

/* 目录 */
.chapter-toc {
  background: #0a0a0f;
  border-radius: 14px;
  padding: 16px;
  min-width: 200px;
  border: 1px solid #1f2937;
}

.toc-title {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 12px;
}

.toc-item {
  display: block;
  font-size: 13px;
  color: #64748b;
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 8px;
  transition: all 0.2s;
  margin-bottom: 2px;
  cursor: pointer;
}

.toc-item:hover {
  background: #1f2937;
  color: #94a3b8;
}

.toc-item.active {
  background: rgba(139, 92, 246, 0.15);
  color: #c4b5fd;
}

/* 章节内容 */
.chapter-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.section-block {
  scroll-margin-top: 80px;
}

.section-title {
  font-size: 22px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #1f2937;
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-title::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 22px;
  background: linear-gradient(180deg, #8b5cf6, #06b6d4);
  border-radius: 2px;
}

/* 文字内容 */
.section-text {
  background: #12121a;
  border-radius: 16px;
  padding: 28px;
  border: 1px solid #1f2937;
  color: #94a3b8;
  font-size: 15px;
  line-height: 1.8;
}

.section-text :deep(strong) {
  color: #f1f5f9;
  font-weight: 600;
}

.section-text :deep(ul) {
  list-style: none;
  padding: 0;
  margin: 12px 0;
}

.section-text :deep(li) {
  padding: 6px 0 6px 20px;
  position: relative;
  color: #94a3b8;
}

.section-text :deep(li)::before {
  content: '▸';
  position: absolute;
  left: 0;
  color: #8b5cf6;
}

.section-text :deep(p) {
  margin-bottom: 12px;
}

.section-text :deep(br) {
  display: block;
  margin: 4px 0;
}

/* 模拟器区域 */
.section-simulator {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.simulator-intro {
  color: #64748b;
  font-size: 14px;
  background: rgba(139, 92, 246, 0.05);
  border: 1px solid rgba(139, 92, 246, 0.15);
  border-radius: 10px;
  padding: 12px 16px;
}

/* 底部操作 */
.chapter-footer {
  background: #12121a;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #1f2937;
}

.footer-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.nav-btn {
  padding: 10px 20px;
  border-radius: 10px;
  border: 1px solid #374151;
  background: transparent;
  color: #94a3b8;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-btn:hover {
  border-color: #8b5cf6;
  color: #c4b5fd;
}

.nav-placeholder {
  width: 120px;
}

.quiz-btn {
  padding: 12px 28px;
  border-radius: 12px;
  border: none;
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 16px rgba(0,0,0,0.3);
}

.quiz-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(0,0,0,0.4);
}

.not-found {
  text-align: center;
  padding: 60px;
  color: #64748b;
}

.not-found a {
  color: #8b5cf6;
  text-decoration: none;
}

@media (max-width: 768px) {
  .chapter-hero {
    grid-template-columns: 1fr;
  }
  .chapter-toc { display: none; }
  .chapter-title { font-size: 24px; }
  .footer-nav { flex-direction: column; }
  .nav-placeholder { display: none; }
}
</style>
