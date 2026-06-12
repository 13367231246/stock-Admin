import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import App from './App.vue'
import router from './router'
import pinia from './stores'
import { useThemeStore } from './stores/modules/theme-store'
import 'ant-design-vue/dist/reset.css'

const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(Antd)

const themeStore = useThemeStore()
themeStore.initTheme()

app.mount('#app')
