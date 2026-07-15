import { createRouter, createWebHistory } from 'vue-router'

// 平台首页
import PlatformHome from '../views/PlatformHome.vue'

// 日语学习（原有）
import Home from '../views/Home.vue'
import LessonList from '../views/LessonList.vue'
import LessonStudy from '../views/LessonStudy.vue'
import Quiz from '../views/Quiz.vue'
import WritingQuiz from '../views/WritingQuiz.vue'
import MistakeBook from '../views/MistakeBook.vue'
import Overview from '../views/Overview.vue'
import KanaTracing from '../views/KanaTracing.vue'

// Launchpad X
import LaunchpadCourseList from '../views/launchpad/CourseListView.vue'
import LaunchpadChapter from '../views/launchpad/ChapterView.vue'
import LaunchpadQuiz from '../views/launchpad/QuizView.vue'
import LaunchpadCertificate from '../views/launchpad/CertificateView.vue'

// 架子鼓
import DrumsCourseList from '../views/drums/CourseListView.vue'
import DrumsLesson from '../views/drums/LessonView.vue'
import DrumsQuiz from '../views/drums/QuizView.vue'

// N2词汇
import N2Home from '../views/n2vocab/HomeView.vue'
import N2Study from '../views/n2vocab/StudyView.vue'
import N2Quiz from '../views/n2vocab/QuizView.vue'

const routes = [
  // 平台首页
  { path: '/', component: PlatformHome },

  // 日语学习
  { path: '/japanese', component: Home },
  { path: '/japanese/lessons', component: LessonList },
  { path: '/japanese/lesson/:id', component: LessonStudy },
  { path: '/japanese/quiz/:id', component: Quiz },
  { path: '/japanese/writing-quiz/:id', component: WritingQuiz },
  { path: '/japanese/mistakes', component: MistakeBook },
  { path: '/japanese/overview', component: Overview },
  { path: '/japanese/kana-tracing', component: KanaTracing },

  // Launchpad X
  { path: '/launchpad', component: LaunchpadCourseList },
  { path: '/launchpad/chapter/:id', component: LaunchpadChapter },
  { path: '/launchpad/quiz/:chapterId', component: LaunchpadQuiz },
  { path: '/launchpad/certificate', component: LaunchpadCertificate },

  // 架子鼓
  { path: '/drums', component: DrumsCourseList },
  { path: '/drums/lesson/:id', component: DrumsLesson },
  { path: '/drums/quiz/:id', component: DrumsQuiz },

  // N2词汇（归属日语学习）
  { path: '/japanese/n2vocab', component: N2Home },
  { path: '/japanese/n2vocab/study/:day', component: N2Study },
  { path: '/japanese/n2vocab/review', component: N2Study },
  { path: '/japanese/n2vocab/quiz/:day', component: N2Quiz },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

export default router
