import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import Directive from './directives'
import 'amfe-flexible'

const app = createApp(App)

app.use(Directive)
app.use(createPinia())
app.use(router)

app.mount('#app')
