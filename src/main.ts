import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { i18n, detectInitialLocale } from './i18n'
import { useThemeStore } from './stores/theme'

document.documentElement.lang = detectInitialLocale()

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(i18n)

// Apply the saved theme before mount to avoid a flash of the wrong theme.
useThemeStore(pinia)

app.mount('#app')
