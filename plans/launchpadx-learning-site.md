# LaunchPad X 学习网站 - 技术架构方案

## 项目概述

基于 Vue 3 框架，面向零基础新手的 Launchpad X 学习网站，暗色 DJ 风格，中文界面，包含课程学习和测试题功能。

---

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.4 | 核心框架（Composition API） |
| Vite | ^5.0 | 构建工具 |
| Vue Router 4 | ^4.3 | 路由管理 |
| Pinia | ^2.1 | 状态管理（学习进度） |
| TailwindCSS | ^3.4 | 样式框架 |
| VueUse | ^10.0 | 工具函数（localStorage 等） |

---

## 项目目录结构

```
launchpadx-learning/
├── public/
│   └── favicon.ico
├── src/
│   ├── assets/
│   │   ├── images/          # 图片资源
│   │   └── styles/
│   │       └── main.css     # 全局样式 + Tailwind 入口
│   ├── components/
│   │   ├── common/
│   │   │   ├── NavBar.vue           # 顶部导航
│   │   │   ├── ProgressBar.vue      # 学习进度条
│   │   │   └── ChapterCard.vue      # 章节卡片
│   │   ├── launchpad/
│   │   │   ├── LaunchpadSimulator.vue  # 互动式 Launchpad 模拟器
│   │   │   ├── PadButton.vue           # 单个发光按键
│   │   │   └── ModeIndicator.vue       # 模式指示器
│   │   └── quiz/
│   │       ├── QuizCard.vue         # 单题卡片
│   │       ├── OptionButton.vue     # 选项按钮
│   │       └── ResultCard.vue       # 结果展示卡
│   ├── views/
│   │   ├── HomeView.vue             # 首页 Landing Page
│   │   ├── CourseListView.vue       # 课程列表页
│   │   ├── chapters/
│   │   │   ├── Chapter1View.vue     # 第1章：认识 Launchpad X
│   │   │   ├── Chapter2View.vue     # 第2章：四种模式详解
│   │   │   ├── Chapter3View.vue     # 第3章：配合 Ableton Live
│   │   │   └── Chapter4View.vue     # 第4章：DJ 实战技巧
│   │   ├── QuizView.vue             # 测试题页面
│   │   └── CertificateView.vue      # 成绩/证书页面
│   ├── stores/
│   │   └── progress.js              # Pinia 学习进度 Store
│   ├── data/
│   │   ├── chapters.js              # 课程内容数据
│   │   └── quizzes.js               # 测试题数据
│   ├── router/
│   │   └── index.js                 # 路由配置
│   ├── App.vue
│   └── main.js
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## 页面路由设计

```
/                    → HomeView（首页）
/courses             → CourseListView（课程列表）
/chapter/1           → Chapter1View（第1章）
/chapter/2           → Chapter2View（第2章）
/chapter/3           → Chapter3View（第3章）
/chapter/4           → Chapter4View（第4章）
/quiz/:chapterId     → QuizView（章节测试，chapterId=0 为总测试）
/certificate         → CertificateView（成绩证书）
```

---

## 页面详细设计

### 1. 首页（HomeView）

**布局：**
- 全屏英雄区：动态 RGB 发光 Launchpad 背景动画 + 标题 + CTA 按钮
- 特性介绍区：3个卡片（学什么 / 怎么学 / 学完测试）
- 课程预览区：4章课程卡片缩略图

**视觉效果：**
- 背景：深黑色 `#0a0a0f`
- 霓虹发光效果：紫色 `#8b5cf6` + 青色 `#06b6d4` 渐变
- 按键动画：模拟 Launchpad 按键随机闪烁

---

### 2. 课程列表页（CourseListView）

**布局：**
- 顶部：总体学习进度条
- 4个章节卡片，显示：
  - 章节标题和描述
  - 完成状态（未开始 / 进行中 / 已完成）
  - 预计阅读时间
  - 进入按钮

---

### 3. 章节内容页（Chapter1-4）

**通用布局：**
- 左侧：章节目录导航（锚点跳转）
- 右侧：内容区域
  - 文字说明
  - 图示/图表
  - **内嵌互动 Launchpad 模拟器**（关键功能）
  - 知识点高亮卡片
- 底部：上一章 / 下一章 / 开始测试 按钮

**各章内容：**

#### 第1章：认识 Launchpad X
- Launchpad X 是什么
- 硬件外观介绍（带标注图）
- 64个 RGB 按键说明
- USB-C 连接方式
- 互动演示：点击模拟器按键，显示该按键的功能说明

#### 第2章：四种模式详解
- Session 模式
- Note 模式（Chromatic / Scale / Drum）
- Custom 模式
- Programmer 模式
- 互动演示：切换模式，模拟器按键颜色随之变化

#### 第3章：配合 Ableton Live
- Ableton Live 界面介绍
- Session View 与 Launchpad 的对应关系
- Clip 触发演示
- Scene 切换演示
- 互动演示：模拟 Session View，点击按键"播放"对应 Clip

#### 第4章：DJ 实战技巧
- 颜色编码规范
- 节拍切换技巧
- Loop 录制
- 现场演出流程
- 互动演示：模拟一个简单的 DJ 演出场景

---

### 4. 互动式 Launchpad 模拟器（核心组件）

```
┌─────────────────────────────────────────┐
│  [Session] [Note] [Custom] [Programmer]  │  ← 模式切换按钮
│  ↑  ↓  ←  →  ○  ○  ○  ○               │  ← 顶部功能键
├─────────────────────────────────────────┤
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │  ← 8×8 RGB 按键
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │
│  ■  ■  ■  ■  ■  ■  ■  ■  │ ▶          │
└─────────────────────────────────────────┘
         ↑ 点击按键时显示 Tooltip 说明
```

**功能：**
- 按键点击：发光动画 + Tooltip 显示功能说明
- 模式切换：不同模式下按键颜色方案不同
- 教学模式：高亮特定按键，引导用户点击

---

### 5. 测试题页面（QuizView）

**题型：**
- 单选题（4个选项）
- 判断题（对/错）
- 图片识别题（指出图中哪个按键是什么功能）

**流程：**
```
进入测试 → 逐题作答 → 即时反馈（对/错 + 解析）→ 查看总分 → 跳转证书页
```

**每章题目数量：**
- 第1章：5题
- 第2章：6题
- 第3章：5题
- 第4章：4题
- 总测试：15题（从各章抽取）

**通过标准：** 60分及以上通过

---

### 6. 成绩/证书页面（CertificateView）

**内容：**
- 动态生成的"结业证书"卡片
- 显示：用户名（可输入）、完成日期、总分
- 炫酷的 RGB 发光边框动画
- 可截图保存

---

## 状态管理（Pinia Store）

```javascript
// stores/progress.js
{
  // 各章完成状态
  chapterProgress: {
    1: 'not-started' | 'in-progress' | 'completed',
    2: 'not-started' | 'in-progress' | 'completed',
    3: 'not-started' | 'in-progress' | 'completed',
    4: 'not-started' | 'in-progress' | 'completed',
  },
  // 各章测试分数
  quizScores: {
    1: null | number,
    2: null | number,
    3: null | number,
    4: null | number,
    0: null | number,  // 总测试
  },
  // 用户名（证书用）
  userName: '',
  // 持久化到 localStorage
}
```

---

## 视觉设计规范

### 颜色系统

```css
/* 背景色 */
--bg-primary: #0a0a0f;      /* 主背景 深黑 */
--bg-secondary: #12121a;    /* 卡片背景 */
--bg-tertiary: #1a1a2e;     /* 悬浮/激活背景 */

/* 主题色 */
--accent-purple: #8b5cf6;   /* 紫色霓虹 */
--accent-cyan: #06b6d4;     /* 青色霓虹 */
--accent-pink: #ec4899;     /* 粉色霓虹 */
--accent-green: #10b981;    /* 绿色（完成状态） */

/* Launchpad 按键颜色 */
--pad-red: #ef4444;         /* 录制中 */
--pad-green: #22c55e;       /* 播放中 */
--pad-yellow: #eab308;      /* 已录制 */
--pad-blue: #3b82f6;        /* 选中 */
--pad-off: #1f2937;         /* 未激活 */

/* 文字色 */
--text-primary: #f1f5f9;
--text-secondary: #94a3b8;
--text-muted: #475569;
```

### 字体

```css
font-family: 'Inter', 'Noto Sans SC', sans-serif;
```

### 特效

- **霓虹发光**：`box-shadow: 0 0 20px var(--accent-purple)`
- **按键按下**：`transform: scale(0.9)` + 发光增强
- **渐变边框**：`border-image: linear-gradient(purple, cyan)`
- **背景粒子**：CSS 动画模拟音频波形

---

## 开发顺序

```mermaid
graph LR
    A[项目初始化] --> B[路由+Store]
    B --> C[公共组件]
    C --> D[Launchpad模拟器]
    D --> E[首页]
    E --> F[课程列表页]
    F --> G[4个章节页]
    G --> H[测试题页]
    H --> I[证书页]
    I --> J[样式优化]
```
