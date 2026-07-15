import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router/index.js'
import './style.css'
import { fetchAllProgress } from './utils/api.js'
import { hydrateProgress } from './stores/progress.js'
import { hydrateN2Progress } from './stores/n2Progress.js'
import { hydrateDrumsProgress } from './stores/drumsProgress.js'

async function bootstrap() {
  const pinia = createPinia()
  const app = createApp(App)
  app.use(pinia)
  app.use(router)

  // Load progress from server; fall back to localStorage silently
  try {
    const remote = await fetchAllProgress()
    if (remote) {
      if (remote.jp) hydrateProgress(remote.jp)
      if (remote.n2) hydrateN2Progress(remote.n2)
      if (remote.drums) hydrateDrumsProgress(remote.drums)
      // launchpad store is Pinia and reads its own state after mount via localStorage;
      // server data for it is written to localStorage here so the store picks it up
      if (remote.launchpad) {
        localStorage.setItem('launchpadx_progress', JSON.stringify(remote.launchpad))
      }
    }
  } catch (e) {
    // no server available — localStorage fallback already in place
  }

  app.mount('#app')
}

bootstrap()
