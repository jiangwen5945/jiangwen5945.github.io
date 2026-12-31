<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import CodeCard from '@/components/CodeCard.vue'
import IframeModal from '@/components/IframeModal.vue'

const baseUrl = import.meta.env.BASE_URL

const preloaderHide = ref(false)
const worksReady = ref(false)
const showTerminal = ref(false)

const typewriterText = ref('')
const typewriterDone = ref(false)
const workScrollProgress = ref(0)
const QUOTE_LINES = ['以前用 Ctrl+C / V 缝合代码', '现在靠 Prompt 许愿编程']
const isReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// 背景音乐
const BGM_SRC = 'https://jiangwen-assets.oss-cn-shenzhen.aliyuncs.com/the-promise.mp3'
const BGM_VOLUME = 0.32
const BGM_MUTED_KEY = 'home_bgm_muted'
const bgmPlaying = ref(false)
const bgmAriaLabel = computed(() =>
  bgmPlaying.value ? '暂停背景音乐：The Promise' : '播放背景音乐：The Promise'
)
const bgmTitle = computed(() =>
  bgmPlaying.value ? '暂停背景音乐 · The Promise' : '播放背景音乐 · The Promise'
)
const readBgmMuted = () => {
  try {
    return localStorage.getItem(BGM_MUTED_KEY) === '1'
  } catch {
    return false
  }
}
const bgmWanted = ref(!readBgmMuted())
let bgmAudio = null
let bgmFirstInteractionBound = false
let bgmUnlockCleanup = null

function ensureBgmAudio() {
  if (bgmAudio) return bgmAudio
  bgmAudio = new Audio(BGM_SRC)
  bgmAudio.loop = true
  bgmAudio.volume = BGM_VOLUME
  bgmAudio.addEventListener('play', () => {
    bgmPlaying.value = true
  })
  bgmAudio.addEventListener('pause', () => {
    bgmPlaying.value = false
  })
  return bgmAudio
}

function saveBgmMuted(muted) {
  try {
    localStorage.setItem(BGM_MUTED_KEY, muted ? '1' : '0')
  } catch {
    // 忽略隐私模式下的存储异常
  }
}

function safePlayBgm() {
  if (!bgmWanted.value) return
  const audio = ensureBgmAudio()
  audio.play().catch(() => {
    // 浏览器禁止自动播放时，等待用户首次交互后再播放
  })
}

function bindBgmUnlock() {
  if (bgmFirstInteractionBound) return
  bgmFirstInteractionBound = true
  const unlock = (e) => {
    // 点击音乐按钮时交给按钮自身的切换逻辑处理
    if (e.target?.closest?.('.bgm-toggle')) return
    if (bgmWanted.value) safePlayBgm()
    removeUnlock()
  }
  const removeUnlock = () => {
    document.removeEventListener('pointerdown', unlock, true)
    document.removeEventListener('keydown', unlock, true)
    bgmFirstInteractionBound = false
    bgmUnlockCleanup = null
  }
  bgmUnlockCleanup = removeUnlock
  document.addEventListener('pointerdown', unlock, true)
  document.addEventListener('keydown', unlock, true)
}

function toggleBgm() {
  if (bgmWanted.value) {
    bgmWanted.value = false
    saveBgmMuted(true)
    if (bgmAudio) bgmAudio.pause()
  } else {
    bgmWanted.value = true
    saveBgmMuted(false)
    if (bgmUnlockCleanup) bgmUnlockCleanup()
    safePlayBgm()
  }
}

const hoverClass = ref('')

const works = [
  {
    title: 'code-lab',
    desc: '代码实验室',
    img: `${baseUrl}img/work/item-1.webp`,
    url: `${baseUrl}zendo`,
    platforms: ['pc'],
    tags: ['Vue 3', 'Vite', '组件实验']
  },
  {
    title: 'my-blog',
    desc: '个人博客',
    img: `${baseUrl}img/work/item-2.webp`,
    url: 'https://blog.jiangwen.site',
    platforms: ['pc', 'app'],
    tags: ['内容展示', '个人博客', '阅读体验']
  },
  {
    title: 'xiamao-mall',
    desc: '电商网站',
    img: `${baseUrl}img/work/item-4.webp`,
    url: 'https://xiamao-mall.jiangwen.site',
    platforms: ['pc'],
    tags: ['电商场景', '响应式', '交互体验']
  },
  {
    title: 'xiamao-admin',
    desc: '后台管理系统',
    img: `${baseUrl}img/work/item-3.webp`,
    url: 'https://xiamao-admin.jiangwen.site',
    platforms: ['pc'],
    tags: ['后台系统', '权限管理', '数据表格']
  },
  {
    title: 'live-dashboard',
    desc: '实时数据大屏展示',
    img: `${baseUrl}img/work/item-5.webp`,
    url: 'https://xiamao-dashboard.jiangwen.site',
    platforms: ['pc'],
    tags: ['实时数据', 'ECharts', '可视化大屏']
  },
  {
    title: 'quiz',
    desc: '前端题库练习助手',
    img: `${baseUrl}img/work/item-6.webp`,
    url: 'https://jiangwen5945.github.io/quiz/',
    platforms: ['pc', 'app'],
    tags: ['题库刷题', '纯离线', '即时解析']
  }
]

const contactInfo = {
  phone: '17759795597',
  email: 'jiangwen5945@gmail.com',
  github: 'https://github.com/jiangwen5945'
}

const aboutCode = `const developer = {
  name: 'jiangwen',
  gender: 'male',
  role: 'Front-end Engineer',
  skill: ['HTML', 'JS', 'CSS'],
  contact: {
    email: '${contactInfo.email}',
    phone: '${contactInfo.phone}'
  },
  sayHello() {
    return '代码对齐了，人生还在微调 🔧'
  }
}

// 点击开启 Terminal 交互终端 →
`

const timers = []

const isMobile = ref(window.innerWidth < 768)
const deviceType = computed(() => (isMobile.value ? 'app' : 'pc'))

function isMatched(item) {
  return item.platforms.includes(deviceType.value)
}

const SPLIT_DEFAULT = 0.5
const SPLIT_LEFT_EXPANDED = 0.65
const SPLIT_RIGHT_EXPANDED = 0.35

const breakpointHandler = () => {
  isMobile.value = window.innerWidth < 768
  if (isMobile.value) {
    hoverClass.value = ''
  }
}

function showToast(msg) {
  const el = document.createElement('div')
  el.textContent = msg
  el.className = 'toast-message'
  document.body.appendChild(el)
  setTimeout(() => {
    el.classList.add('is-hiding')
    setTimeout(() => el.remove(), 300)
  }, 2500)
}

function handleWorkClick(item) {
  if (isMatched(item)) {
    window.open(item.url, '_blank')
    return
  }
  const target = isMobile.value ? '电脑' : '手机'
  showToast(`请在${ target }端打开此项目`)
}

function handleCodeCardClick() {
  if (isMobile.value) {
    window.open('https://jiangwen5945.github.io/terminal-portfolio/', '_blank')
  } else {
    showTerminal.value = true
  }
}

function scrollToWorks() {
  document.getElementById('work')?.scrollIntoView({
    behavior: isReducedMotion() ? 'auto' : 'smooth'
  })
}

async function copyEmail() {
  const email = contactInfo.email
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(email)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = email
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      textarea.remove()
    }
    showToast('邮箱已复制')
  } catch {
    showToast(`邮箱：${email}`)
  }
}

let observer = null
let mouseMoveHandler = null
let mouseLeaveHandler = null
let windowMouseOutHandler = null
let mouseMoveRaf = 0
let lastClientX = 0
let pointerInside = false
let scrollRaf = 0
let scrollHandler = null

// 作品卡片滚动出入视窗时按可见比例轻微缩放，并同步「我的作品」文字填充进度
function updateCardScale() {
  const reducedMotion = isReducedMotion()
  const viewport = window.innerHeight

  if (!reducedMotion) {
    document.querySelectorAll('#work .showcase .item').forEach((el) => {
      const rect = el.getBoundingClientRect()
      const height = rect.height || 1
      const visible = Math.max(0, Math.min(rect.bottom, viewport) - Math.max(rect.top, 0))
      const ratio = Math.min(1, visible / height)
      const scale = 0.8 + 0.2 * Math.min(1, ratio / 0.85)
      el.style.setProperty('--card-scale', scale.toFixed(3))
    })
  }

  const workEl = document.getElementById('work')
  if (workEl) {
    const rect = workEl.getBoundingClientRect()
    const scrollable = Math.max(1, rect.height - viewport)
    const scrolled = Math.max(0, Math.min(scrollable, -rect.top))
    workScrollProgress.value = Number((scrolled / scrollable).toFixed(4))
  }
}

// 左右两侧入场时序：预加载结束 + 左侧动画完成后，右侧作品才依次出现
let pageLoaded = false
let leftAnimationsDone = false
let revealScheduled = false
let preloaderDoneAt = 0

function startWorksReveal() {
  const items = document.querySelectorAll('.scroll-animated-from-right')
  if (!items.length) return
  worksReady.value = true
  observer = new IntersectionObserver(
    (entries) => {
      let step = 0
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target
          el.style.animationDelay = `${step * 180}ms`
          el.classList.add('revealed')
          step++
          observer.unobserve(el)
        }
      })
    },
    { threshold: 0.3 }
  )
  items.forEach((el) => observer.observe(el))
}

function tryRevealWorks() {
  if (revealScheduled || !pageLoaded || !leftAnimationsDone) return
  revealScheduled = true
  // 左侧动画完成后再稍作停顿，让左右入场节奏更有层次
  const wait = Math.max(80, preloaderDoneAt - Date.now()) + 100
  timers.push(setTimeout(startWorksReveal, wait))
}

function handlePageLoaded() {
  preloaderHide.value = true
  pageLoaded = true
  // 预加载收起过渡：0.1s 延迟 + 0.4s 收起
  preloaderDoneAt = Date.now() + 500
  tryRevealWorks()
}

onMounted(() => {
  // 背景音乐按需加载：默认不请求音频，用户首次交互后再播放
  if (bgmWanted.value) {
    if (navigator.userActivation?.hasBeenActive) {
      safePlayBgm()
    } else {
      bindBgmUnlock()
    }
  }

  if (document.readyState === 'complete') {
    handlePageLoaded()
  } else {
    window.addEventListener('load', handlePageLoaded, { once: true })
  }

  // 左侧动画：200ms 延迟 + 450ms 过渡，结束后再通知右侧入场
  timers.push(setTimeout(() => {
    leftAnimationsDone = true
    tryRevealWorks()
  }, 650))

  timers.push(setTimeout(() => {
    if (isReducedMotion()) {
      typewriterText.value = QUOTE_LINES.join('<br>')
      typewriterDone.value = true
      return
    }
    let lineIdx = 0
    let charIdx = 0

    const typeNext = () => {
      if (lineIdx >= QUOTE_LINES.length) {
        typewriterDone.value = true
        return
      }
      if (charIdx < QUOTE_LINES[lineIdx].length) {
        // 换行和下一行首字符一起写入，避免尾部单独出现 <br> 把光标挤到空行再回弹
        if (charIdx === 0 && lineIdx > 0) {
          typewriterText.value += '<br>'
        }
        typewriterText.value += QUOTE_LINES[lineIdx][charIdx]
        charIdx++
        timers.push(setTimeout(typeNext, 80 + Math.random() * 40))
      } else {
        lineIdx++
        charIdx = 0
        if (lineIdx >= QUOTE_LINES.length) {
          typewriterDone.value = true
          return
        }
        timers.push(setTimeout(typeNext, 500))
      }
    }
    typeNext()
  }, 350))

  mouseLeaveHandler = () => {
    pointerInside = false
    if (mouseMoveRaf) {
      cancelAnimationFrame(mouseMoveRaf)
      mouseMoveRaf = 0
    }
    hoverClass.value = ''
  }

  windowMouseOutHandler = (e) => {
    if (!e.relatedTarget && !e.toElement) {
      mouseLeaveHandler()
    }
  }

  mouseMoveHandler = (e) => {
    if (isMobile.value || showTerminal.value) return
    pointerInside = true
    lastClientX = e.clientX
    if (mouseMoveRaf) return
    mouseMoveRaf = requestAnimationFrame(() => {
      mouseMoveRaf = 0
      if (!pointerInside || isMobile.value || showTerminal.value) return
      const width = window.innerWidth
      if (!width) return
      const x = lastClientX
      const current = hoverClass.value

      // 按当前实际分界线判定（初始 50%，左栏展开 65%，右栏展开 35%），避免在已展开区域内移动时误触回弹
      if (!current) {
        hoverClass.value = x < width * SPLIT_DEFAULT ? 'hover-left' : 'hover-right'
      } else if (current === 'hover-left' && x > width * SPLIT_LEFT_EXPANDED) {
        hoverClass.value = 'hover-right'
      } else if (current === 'hover-right' && x < width * SPLIT_RIGHT_EXPANDED) {
        hoverClass.value = 'hover-left'
      }
    })
  }

  document.addEventListener('mousemove', mouseMoveHandler, { passive: true })
  document.documentElement.addEventListener('mouseleave', mouseLeaveHandler)
  window.addEventListener('mouseout', windowMouseOutHandler)
  window.addEventListener('blur', mouseLeaveHandler)

  window.addEventListener('resize', breakpointHandler)

  scrollHandler = () => {
    if (scrollRaf) return
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0
      updateCardScale()
    })
  }
  window.addEventListener('scroll', scrollHandler, { passive: true })
  window.addEventListener('resize', scrollHandler, { passive: true })
  updateCardScale()
})

onUnmounted(() => {
  timers.forEach(clearTimeout)
  if (mouseMoveHandler) {
    document.removeEventListener('mousemove', mouseMoveHandler)
  }
  if (mouseLeaveHandler) {
    document.documentElement.removeEventListener('mouseleave', mouseLeaveHandler)
    window.removeEventListener('blur', mouseLeaveHandler)
  }
  if (windowMouseOutHandler) {
    window.removeEventListener('mouseout', windowMouseOutHandler)
  }
  if (mouseMoveRaf) cancelAnimationFrame(mouseMoveRaf)
  if (observer) {
    observer.disconnect()
  }
  window.removeEventListener('resize', breakpointHandler)
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler)
    window.removeEventListener('resize', scrollHandler)
  }
  if (scrollRaf) cancelAnimationFrame(scrollRaf)
  if (bgmUnlockCleanup) bgmUnlockCleanup()
  if (bgmAudio) {
    bgmAudio.pause()
    bgmAudio.removeAttribute('src')
    bgmAudio.load()
    bgmAudio = null
  }
})
</script>

<template>
  <div :class="['home', hoverClass]">
    <div :class="['preloader', { 'hide-preloader': preloaderHide }]">
      <div class="spinner"></div>
    </div>

    <IframeModal
      :visible="showTerminal"
      src="https://jiangwen5945.github.io/terminal-portfolio/"
      @close="showTerminal = false"
    />

    <button
      class="bgm-toggle"
      :class="{ 'is-playing': bgmPlaying }"
      type="button"
      :aria-label="bgmAriaLabel"
      :aria-pressed="bgmPlaying"
      :title="bgmTitle"
      @click.stop="toggleBgm"
    >
      <span class="bgm-bars" aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
      </span>
      <span class="bgm-text">The Promise</span>
    </button>

    <!-- 左侧：第一屏内容 -->
    <aside id="intro" class="intro-panel">
      <div class="intro-inner">
      <div class="vertical-decor" aria-hidden="true">
        <span class="decor-line"></span>
        <span class="decor-text">JiangWen · Front-end Engineer · Portfolio</span>
      </div>
      <div class="container-mid">
        <div
          class="animation-container animation-fade-down code-card"
          role="button"
          tabindex="0"
          aria-label="打开交互终端"
          @click="handleCodeCardClick"
          @keydown.enter.prevent="handleCodeCardClick"
          @keydown.space.prevent="handleCodeCardClick"
        >
          <!-- 框架层：铺满当前栏宽（65vw），只画背景与标题栏 -->
          <div class="code-frame" aria-hidden="true">
            <div class="frame-bar">
              <span class="frame-dot frame-dot-red"></span>
              <span class="frame-dot frame-dot-yellow"></span>
              <span class="frame-dot frame-dot-green"></span>
              <span class="frame-file">about.js</span>
            </div>
          </div>
          <!-- 内容层：固定 50vw，随分栏整体位移，和引语完全同一套规则 -->
          <div class="code-wrap">
            <CodeCard :code="aboutCode" />
          </div>
        </div>
        <div class="quote-panel">
          <div class="animation-container animation-fade-left">
            <p class="subline">
              <span class="subline-divider" aria-hidden="true"></span>
              <span v-html="typewriterText"></span
              ><span
                class="typewriter-cursor"
                :class="{ 'is-done': typewriterDone }"
                >|</span
              >
            </p>
          </div>
        </div>
        <button
          class="mobile-scroll-hint"
          type="button"
          aria-label="向下查看我的作品"
          @click="scrollToWorks"
        >
          <span>WORKS</span>
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
      </div>
    </aside>

    <!-- 右侧：第三屏「我的作品」 -->
    <div class="content-area">
      <div class="content-area-inner">
        <section id="work">
          <div class="showcase">
            <div
              v-for="item in works"
              :key="item.title"
              class="item scroll-animated-from-right"
              v-hover3d
            >
              <a
                class="work-link"
                :href="item.url"
                :aria-label="`查看项目：${item.title} ${item.desc}`"
                @click.prevent="handleWorkClick(item)"
              >
                <div class="info">
                  <div class="container-mid">
                    <h5>{{ item.title }}</h5>
                    <p>{{ item.desc }}</p>
                    <div class="item-tags">
                      <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
                    </div>
                  </div>
                </div>
                <div
                  class="background-image"
                  :style="{ backgroundImage: `url(${item.img})` }"
                ></div>
              </a>
              <div class="device-badges">
                <span v-for="p in item.platforms" :key="p" class="badge">
                  {{ p === 'pc' ? 'PC' : 'App' }}
                </span>
              </div>
            </div>
          </div>
          <div class="works-title" :class="{ 'is-visible': worksReady }">
            <div
              class="works-title-inner"
              :style="{
                '--work-progress-pct': `${(workScrollProgress * 100).toFixed(2)}%`
              }"
            >
              <span class="title-line"></span>
              <span class="works-en">WORKS</span>
              <h3 class="headline">我的作品</h3>
              <span class="title-line"></span>
            </div>
          </div>
        </section>
        <div class="contact-footer">
          <button
            class="contact-copy"
            type="button"
            aria-label="复制邮箱地址"
            title="点击复制邮箱"
            @click.stop="copyEmail"
          >
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span>{{ contactInfo.email }}</span>
            <span class="copy-hint">复制</span>
          </button>
          <a
            class="contact-copy"
            :href="contactInfo.github"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="访问 GitHub 主页"
            title="访问 GitHub 主页"
          >
            <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
            <span>GitHub</span>
            <span class="copy-hint">↗</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
:global(html) {
  scrollbar-width: thin;
  scrollbar-color: rgba(15, 16, 26, 0.24) transparent;
}

:global(body) {
  margin: 0;
  padding: 0;
}

:global(::-webkit-scrollbar) {
  width: 6px;
  height: 6px;
}

:global(::-webkit-scrollbar-track) {
  background: transparent;
}

:global(::-webkit-scrollbar-thumb) {
  border-radius: 999px;
  background: rgba(15, 16, 26, 0.22);
}

:global(::-webkit-scrollbar-thumb:hover) {
  background: rgba(15, 16, 26, 0.42);
}

:global(.toast-message) {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 9999;
  padding: 12px 24px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.75);
  color: #fff;
  font-family: var(--font-primary, sans-serif);
  font-size: 14px;
  line-height: 1.4;
  text-align: center;
  pointer-events: none;
  transform: translate(-50%, -50%);
  transition: opacity 0.3s;

  &.is-hiding {
    opacity: 0;
  }
}

.home {
  --font-primary: 'PingFang SC', 'Hiragino Sans GB', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif;
  --font-heading: 'SF Pro Display', 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  --font-serif: Georgia, 'Songti SC', 'Noto Serif SC', 'STSong', serif;
  --color-black: #000;
  --color-white: #fff;
  --color-dark: #111;
  --fs-lg: min(5.333vw, 24px);
  --split-transition: 0.9s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: var(--font-primary);
  font-weight: 400;
  color: var(--color-black);
  background: var(--color-white);
  -webkit-font-smoothing: antialiased;

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    font-family: var(--font-heading);
    font-weight: 600;
    letter-spacing: 0.02em;
    color: var(--color-black);
  }

  h3 {
    font-size: min(7.467vw, 33.6px);
  }
  h5 {
    font-size: var(--fs-lg);
  }

  a {
    cursor: pointer;
    text-decoration: none;
  }
}

/* 预加载 */
.preloader {
  position: fixed;
  z-index: 100000;
  bottom: 0;
  left: 0;
  overflow: hidden;
  width: 100%;
  height: 100%;
  background: var(--color-white);

  &.hide-preloader {
    transform: translateY(100%);
    pointer-events: none;
    transition: transform 0.4s ease 0.1s;

    .spinner {
      opacity: 0;
      transition: opacity 0.3s ease;
    }
  }

  .spinner {
    position: absolute;
    top: 50%;
    left: 50%;
    display: block;
    width: 50px;
    height: 50px;
    margin-top: -25px;
    margin-left: -25px;
    border-radius: 100%;
    background-color: var(--color-dark);
    animation: spinner-pulse 0.6s infinite ease-in-out;
  }
}

@keyframes spinner-pulse {
  0% {
    transform: scale(0);
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

/* 左侧：第一屏（固定，深邃暗夜蓝灰质感 + 柔和氛围光与网格，与右侧白底网格呼应） */
.intro-panel {
  position: fixed;
  z-index: 10;
  top: 0;
  left: 0;
  width: 65vw;
  height: 100vh;
  height: 100dvh;
  box-sizing: border-box;
  overflow: hidden;
  background: radial-gradient(
    ellipse 88% 72% at 50% 42%,
    #181a28 0%,
    #10111a 56%,
    #0b0c12 100%
  );
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  color: var(--color-white);
  contain: layout paint;
  transform: translateX(-15vw);
  will-change: transform;
  transition: transform var(--split-transition);

  /* 柔和的暗室氛围光晕（与代码高亮及右侧作品封面色系一致） */
  &::before {
    content: '';
    position: absolute;
    z-index: 0;
    inset: -18%;
    pointer-events: none;
    background:
      radial-gradient(
        circle at 24% 22%,
        rgba(137, 180, 250, 0.13) 0%,
        transparent 44%
      ),
      radial-gradient(
        circle at 78% 30%,
        rgba(203, 166, 247, 0.11) 0%,
        transparent 46%
      ),
      radial-gradient(
        circle at 62% 82%,
        rgba(137, 220, 235, 0.09) 0%,
        transparent 48%
      ),
      radial-gradient(
        circle at 28% 78%,
        rgba(166, 227, 161, 0.06) 0%,
        transparent 42%
      );
    opacity: 0.78;
    transition: opacity 0.6s ease;
    animation: intro-aura-drift 18s ease-in-out infinite alternate;
  }

  /* 32px 建筑细线网格（与右侧 content-area 网格镜像呼应，边缘渐隐） */
  &::after {
    content: '';
    position: absolute;
    z-index: 1;
    inset: 0;
    pointer-events: none;
    background-image:
      radial-gradient(
        ellipse 80% 74% at 50% 46%,
        rgba(11, 12, 18, 0) 0%,
        rgba(11, 12, 18, 0) 46%,
        rgba(11, 12, 18, 0.72) 78%,
        rgba(11, 12, 18, 1) 100%
      ),
      linear-gradient(to right, rgba(255, 255, 255, 0.038) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255, 255, 255, 0.038) 1px, transparent 1px);
    background-size:
      100% 100%,
      32px 32px,
      32px 32px;
  }

  /* 面板内内容层：固定为「静止态」宽度，只做位移/缩放的合成器动画 */
  .intro-inner {
    position: relative;
    width: 50vw;
    height: 100%;
    box-sizing: border-box;
    transform-origin: left center;
    transform: translateX(15vw);
    transition: transform var(--split-transition);
  }

  .vertical-decor {
    position: absolute;
    left: clamp(18px, 2.4vw, 36px);
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    z-index: 3;
    pointer-events: none;
    transition: opacity 0.65s ease, transform var(--split-transition);

    .decor-line {
      width: 1px;
      height: 56px;
      background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.35));
    }

    .decor-text {
      writing-mode: vertical-rl;
      text-orientation: mixed;
      white-space: nowrap;
      font-family: var(--font-serif);
      font-size: 12px;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.4);
    }
  }

  .quote-panel {
    position: absolute;
    z-index: 4;
    left: 0;
    right: 0;
    bottom: clamp(88px, 14vh, 144px);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 24px;
    box-sizing: border-box;
    pointer-events: none;
    will-change: transform;
    transition: transform var(--split-transition);
  }

  /* 代码块比可见区宽 15vw，静止态用位移还原到 50vw 内居中 */
  .container-mid {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    max-width: none;
    display: flex;
    flex-direction: column;
    align-items: stretch;

    .code-card {
      position: relative;
      display: block;
      width: 65vw;
      flex: 1;
      min-height: 0;
      cursor: pointer;

      &:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.65);
        outline-offset: -4px;
      }
    }

    .code-frame {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        ellipse 68% 54% at 50% 46%,
        rgba(28, 30, 48, 0.34) 0%,
        rgba(14, 15, 24, 0.08) 72%,
        transparent 100%
      );
      transition: background 0.4s ease;

      .frame-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 48px;
        padding: 0 20px;
        box-sizing: border-box;
        background: rgba(255, 255, 255, 0.05);
        border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        transition: background 0.2s ease;
      }

      .frame-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;

        &-red {
          background: #ff5f57;
        }

        &-yellow {
          background: #febc2e;
        }

        &-green {
          background: #28c840;
        }
      }

      .frame-file {
        margin-left: auto;
        font-family: 'SF Mono', 'Fira Code', monospace;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.38);
        /* 标题贴着「当前可见宽度」的右边缘 */
        transform: translateX(-15vw);
        will-change: transform;
        transition: transform var(--split-transition);
      }
    }

    .code-wrap {
      position: relative;
      z-index: 2;
      width: 50vw;
      height: 100%;
      transform: translateX(0);
      will-change: transform;
      transition: transform var(--split-transition);

      &:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.65);
        outline-offset: -4px;
      }

      :deep(.card) {
        width: 100%;
        height: 100%;
        max-width: none;
        border: none;
        border-radius: 0;
        background: transparent;
        box-shadow: none !important;
        transform: none !important;
        transition: none;
      }

      :deep(.mac-window) {
        display: flex;
        flex-direction: column;
        height: 100%;
        box-sizing: border-box;
        /* 让出框架层标题栏的高度 */
        padding-top: 48px;
        border-radius: 0;
        font-size: 14px;
        background: transparent;
      }

      /* 框架层已经画了标题栏，这里只占位 */
      :deep(.title-bar) {
        display: none;
      }

      :deep(.code-body) {
        flex: 1;
        min-height: 0;
        aspect-ratio: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px clamp(28px, 4vw, 56px) 224px;
        overflow: auto;
      }

      :deep(.code-body pre) {
        font-size: 14px;
        line-height: 1.9;
        transition: font-size 0.65s ease;
      }
    }

    .mobile-scroll-hint {
      display: none;
    }

    p.subline {
      position: relative;
      z-index: 2;
      box-sizing: border-box;
      font-family: var(--font-serif);
      font-size: min(2.8vw, 19px);
      line-height: 1.7em;
      margin: 0;
      padding: 0 clamp(52px, 4vw, 72px);
      text-align: center;
      color: var(--color-white);

      .subline-divider {
        position: absolute;
        top: -26px;
        left: 50%;
        transform: translateX(-50%);
        width: 168px;
        height: 1px;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(255, 255, 255, 0.24),
          transparent
        );
      }

      &::before,
      &::after {
        font-family: Georgia, 'Times New Roman', 'Songti SC', serif;
        font-size: 2.1em;
        font-weight: 700;
        line-height: 0;
        color: rgba(255, 255, 255, 0.46);
        vertical-align: -0.14em;
      }

      &::before {
        content: '\201C';
        margin-right: 0.04em;
      }

      &::after {
        content: '\201D';
        margin-left: 0.04em;
      }
    }

  }
}

/* 右侧底部联系方式 */
.contact-footer {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  max-width: 576px;
  margin: 0 auto;
  padding: 0 0 clamp(30px, 4vw, 46px);
}

.contact-copy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  color: rgba(0, 0, 0, 0.64);
  font-family: var(--font-primary);
  font-size: 12px;
  line-height: 1.4;
  letter-spacing: 0.03em;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  transition:
    color 0.25s ease,
    border-color 0.25s ease,
    background-color 0.25s ease,
    box-shadow 0.25s ease;

  svg {
    flex-shrink: 0;
    opacity: 0.6;
  }

  .copy-hint {
    padding-left: 5px;
    border-left: 1px solid rgba(0, 0, 0, 0.12);
    font-size: 10px;
    color: rgba(0, 0, 0, 0.38);
  }

  &:hover {
    color: #111;
    border-color: rgba(0, 0, 0, 0.28);
    background: #fff;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  }

  &:focus-visible {
    outline: 2px solid #111;
    outline-offset: 3px;
  }
}

/* 背景音乐开关 */
.bgm-toggle {
  position: fixed;
  z-index: 1000;
  right: 24px;
  bottom: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  padding: 0 14px 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  background: rgba(17, 17, 24, 0.9);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  transition:
    transform 0.25s ease,
    background-color 0.25s ease,
    box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    background: rgba(28, 28, 42, 0.88);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.24);
  }

  &:active {
    transform: translateY(0) scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.75);
    outline-offset: 3px;
  }

  .bgm-text {
    font-family: var(--font-primary);
    font-size: 12px;
    letter-spacing: 0.04em;
    line-height: 1;
    white-space: nowrap;
    color: rgba(255, 255, 255, 0.86);
  }

  .bgm-bars {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 16px;

    i {
      display: block;
      width: 2.5px;
      height: 11px;
      border-radius: 2px;
      background: currentColor;
      opacity: 0.7;
      transform: scaleY(0.55);
      transition: opacity 0.25s ease;

      &:nth-child(2) {
        transform: scaleY(0.95);
      }

      &:nth-child(3) {
        transform: scaleY(0.7);
      }
    }
  }

  &.is-playing {
    .bgm-bars i {
      opacity: 1;
      animation: bgm-bar 0.9s ease-in-out infinite;

      &:nth-child(1) {
        animation-delay: -0.2s;
      }

      &:nth-child(2) {
        animation-delay: -0.5s;
      }

      &:nth-child(3) {
        animation-delay: -0.8s;
      }
    }
  }
}

@keyframes bgm-bar {
  0%,
  100% {
    transform: scaleY(0.35);
  }
  50% {
    transform: scaleY(1);
  }
}

/* 入场动画：直接用 CSS 动画，刷新或热更新后都会自动完成，不依赖 JS 补 class */
.animation-container {
  display: flex;
  justify-content: center;
  width: 100%;

  &.cursor-pointer {
    cursor: pointer;
  }

  &.animation-fade-down {
    animation: intro-fade-down 0.45s ease 0.2s both;
  }

  &.animation-fade-left {
    animation: intro-fade-left 0.45s ease 0.2s both;
  }
}

@keyframes intro-fade-down {
  from {
    transform: translateY(-10vh);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes intro-fade-left {
  from {
    transform: translateX(10vh);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 打字机光标 */
.typewriter-cursor {
  display: inline-block;
  margin-left: 2px;
  color: var(--color-white);
  animation: cursor-blink 0.8s step-end infinite;

  &.is-done {
    animation: cursor-idle 2.4s ease-in-out infinite;
  }
}

@keyframes cursor-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

@keyframes cursor-idle {
  0%,
  100% {
    opacity: 0.42;
  }
  50% {
    opacity: 0.1;
  }
}

/* 右侧内容区域 */
.content-area {
  position: relative;
  margin-left: 35vw;
  /* 用 100% 而不是 65vw：滚动条占位时 vw 会按视口宽算，右缘会多出 11~17px 导致横向滚动条 */
  width: calc(100% - 35vw);
  box-sizing: border-box;
  background-color: #fff;
  background-image:
    linear-gradient(to right, rgba(0, 0, 0, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.04) 1px, transparent 1px);
  background-size: 32px 32px;
  contain: layout;
  transition: background-color 0.5s ease;

  .content-area-inner {
    position: relative;
    width: 50vw;
    padding: 0 clamp(24px, 3vw, 48px);
    box-sizing: border-box;
    /* 缩放锚在左上角：右栏变窄时卡片只往右下收，不会整体跳着居中 */
    transform-origin: left top;
    transform: translateX(15vw);
    transition: transform var(--split-transition);

    section {
      max-width: 530px;
      margin: 0 auto;
    }
  }
}

/* 作品 */
#work {
  min-height: 100vh;
  max-width: 576px;
  margin: 0 auto;
  padding: 80px 0 40px;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  column-gap: clamp(36px, 4.2vw, 60px);
  align-items: stretch;

  .works-title {
    display: flex;
    align-items: flex-start;
    justify-content: center;

    .works-title-inner {
      position: sticky;
      top: 50vh;
      transform: translateY(calc(-50% + 10px));
      opacity: 0;
      transition:
        opacity 0.5s ease,
        transform 0.5s ease;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    &.is-visible .works-title-inner {
      opacity: 1;
      transform: translateY(-50%);
    }

    .title-line {
      width: 1px;
      height: 42px;
      flex-shrink: 0;

      &:first-child {
        background: linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.26));
      }

      &:last-child {
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.26), transparent);
      }
    }

    .works-en {
      writing-mode: vertical-rl;
      text-orientation: mixed;
      font-family: var(--font-serif);
      font-size: 9px;
      letter-spacing: 0.34em;
      line-height: 1;
      color: rgba(0, 0, 0, 0.34);
      white-space: nowrap;
    }

    h3.headline {
      writing-mode: vertical-rl;
      text-orientation: upright;
      font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0.42em;
      line-height: 1;
      margin: 0;
      padding: 0;
      white-space: nowrap;
      color: transparent;
      background-image: linear-gradient(
        to bottom,
        rgba(15, 16, 26, 0.92) 0%,
        rgba(15, 16, 26, 0.92) var(--work-progress-pct, 0%),
        rgba(15, 16, 26, 0.28) var(--work-progress-pct, 0%),
        rgba(15, 16, 26, 0.28) 100%
      );
      -webkit-background-clip: text;
      background-clip: text;
    }
  }
}

#work .showcase .item {
  position: relative;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 2.14 / 1;
  max-height: 220px;
  margin-bottom: 5.5vh;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--fs-lg);
  box-sizing: border-box;
  background: var(--color-dark);
  box-shadow: 0 6px 20px rgba(10, 12, 24, 0.08);
  transform-origin: center center;
  scale: var(--card-scale, 1);
  transition:
    border-color 0.35s ease,
    box-shadow 0.35s ease,
    transform 0.35s ease;

  &:hover {
    border-color: rgba(255, 255, 255, 0.22);
    box-shadow: 0 18px 40px rgba(10, 12, 24, 0.24);

    .background-image {
      transform: scale(1.045);
      filter: brightness(1.08);
    }

    .info {
      background: linear-gradient(
        95deg,
        rgba(8, 10, 18, 0.78) 0%,
        rgba(8, 10, 18, 0.32) 42%,
        rgba(8, 10, 18, 0.02) 72%,
        rgba(8, 10, 18, 0) 100%
      );

      .container-mid {
        transform: translateY(calc(-50% - 3px));

        .item-tags span {
          border-color: rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.16);
          color: #fff;
        }
      }
    }

    .work-link::after {
      transform: translateX(300%) skewX(-18deg);
      transition: transform 0.85s ease;
    }
  }

  &:last-child {
    margin-bottom: 0;
  }

  .info {
    position: absolute;
    z-index: 100;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    color: var(--color-white);
    background: linear-gradient(
      95deg,
      rgba(8, 10, 18, 0.72) 0%,
      rgba(8, 10, 18, 0.34) 45%,
      rgba(8, 10, 18, 0.04) 76%,
      rgba(8, 10, 18, 0) 100%
    );
    transition: background 0.35s ease;

    .container-mid {
      position: absolute;
      top: 50%;
      left: 0;
      width: 100%;
      padding: 0 min(16vw, 30px);
      transform: translateY(-50%);
      box-sizing: border-box;
      transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);

      h5 {
        color: var(--color-white);
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
        transition: font-size 0.65s ease;
      }

      p {
        position: relative;
        letter-spacing: 0.025em;
        font-size: min(4vw, 16px);
        opacity: 0.88;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        transition: font-size 0.65s ease;
      }

      .item-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 9px;

        span {
          display: inline-block;
          padding: 2px 8px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.14);
          font-family: var(--font-primary);
          font-size: 10px;
          line-height: 1.5;
          letter-spacing: 0.03em;
          color: rgba(255, 255, 255, 0.86);
          transition:
            border-color 0.3s ease,
            background-color 0.3s ease,
            color 0.3s ease;
        }
      }
    }
  }

  .work-link {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    overflow: hidden;

    &:focus-visible {
      outline: 2px solid #111;
      outline-offset: 3px;
    }

    &::after {
      content: '';
      position: absolute;
      z-index: 50;
      top: 0;
      left: 0;
      width: 55%;
      height: 100%;
      pointer-events: none;
      background: linear-gradient(
        105deg,
        transparent 20%,
        rgba(255, 255, 255, 0.1) 38%,
        rgba(255, 255, 255, 0.38) 50%,
        rgba(255, 255, 255, 0.1) 62%,
        transparent 80%
      );
      transform: translateX(-180%) skewX(-18deg);
    }
  }

  .background-image {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-repeat: no-repeat;
    background-position: center;
    background-size: cover;
    transition:
      transform 0.6s ease,
      filter 0.45s ease;
  }

  .device-badges {
    position: absolute;
    z-index: 200;
    top: 12px;
    right: 12px;
    display: flex;
    gap: 6px;

    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 100px;
      font-size: 11px;
      font-family: var(--font-primary);
      font-weight: 700;
      letter-spacing: 0.05em;
      line-height: 1.6;
      border: 1.5px solid rgba(255, 255, 255, 0.8);
      color: rgba(255, 255, 255, 0.9);
      background: rgba(0, 0, 0, 0.52);
    }
  }
}

/* 滚动显现 */
@keyframes card-rise {
  from {
    opacity: 0;
    transform: translateY(56px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.scroll-animated-from-right {
  opacity: 0;

  &.revealed {
    opacity: 1;
    animation: card-rise 0.75s cubic-bezier(0.22, 0.61, 0.36, 1) backwards;
  }
}

@keyframes intro-aura-drift {
  0% {
    transform: translate3d(-1.5%, -1%, 0) scale(1);
  }
  100% {
    transform: translate3d(1.5%, 1.5%, 0) scale(1.04);
  }
}

/* 鼠标移到左侧：左栏展开至 65vw、右栏压缩至 35vw —— 只做位移与等比缩放（合成器动画） */
.home.hover-left {
  .intro-panel {
    transform: translateX(0);

    &::before {
      opacity: 1;
    }

    .intro-inner {
      transform: translateX(0);
    }

    /* 内容层右移半个栏宽差 → 在 65vw 里居中；引语同一规则 */
    .code-wrap {
      transform: translateX(7.5vw);
    }

    .quote-panel {
      transform: translateX(7.5vw);
    }

    .code-frame {
      background: radial-gradient(
        ellipse 72% 58% at 50% 46%,
        rgba(34, 37, 60, 0.44) 0%,
        rgba(18, 20, 32, 0.14) 72%,
        transparent 100%
      );

      .frame-file {
        transform: translateX(0);
      }

      .frame-bar {
        background: rgba(255, 255, 255, 0.09);
      }
    }
  }

  .content-area .content-area-inner {
    /* 缩放锚在左上：卡片缩到 35vw 宽并正好贴到右边缘，不做整体居中位移 */
    transform: translateX(calc(30vw - 63px)) scale(0.875);
  }
}

/* 鼠标移到右侧：左栏收缩至 35vw、右栏展开至 65vw，左栏内容等比缩小并淡化竖排装饰 */
.home.hover-right {
  .intro-panel {
    transform: translateX(-30vw);

    /* 卡片左边缘固定在 0，只由面板右边缘裁切：顶部标题栏完整、左边缘不丢 */
    .intro-inner {
      transform: translateX(30vw);
    }

    .vertical-decor {
      opacity: 0.2;
    }

    /* 内容层左移半个栏宽差 → 在 35vw 里居中；引语同一规则 */
    .code-wrap {
      transform: translateX(-7.5vw);
    }

    .quote-panel {
      transform: translateX(-7.5vw);
    }

    .code-frame .frame-file {
      transform: translateX(-30vw);
    }
  }

  .content-area .content-area-inner {
    transform: translateX(7.5vw);
  }
}

/* 平板尺寸：左侧代码卡片缩小字号避免溢出 */
@media (min-width: 768px) and (max-width: 1023px) {
  .intro-panel {
    padding: 24px;

    .container-mid .code-wrap :deep(.mac-window) {
      font-size: 11px;
    }

    .vertical-decor {
      left: 10px;

      .decor-text {
        font-size: 11px;
      }
    }
  }
}

/* 移动端样式 */
@media (max-width: 767px) {
  .bgm-toggle {
    right: 16px;
    bottom: 18px;
    height: 38px;
    padding: 0 12px;

    .bgm-text {
      display: none;
    }
  }

  .intro-panel {
    position: relative;
    width: 100%;
    min-height: 100vh;
    /* svh：地址栏展开时的可视高度，首屏内容永远完整落在屏幕内 */
    min-height: 100svh;
    transform: none;

    .intro-inner {
      position: static;
      width: 100%;
      /* 用确定高度而不是 min-height，代码卡才能靠 flex:1 撑满第一屏 */
      height: 100vh;
      height: 100svh;
      transform: none;
    }

    .container-mid {
      .code-card {
        width: 100%;
      }

      .code-wrap {
        width: 100%;
        transform: none;

        :deep(.code-body) {
          /* safe：放得下就居中，放不下退回左对齐，避免长行被裁掉左半截 */
          justify-content: safe center;
        }
      }

      .code-frame {
        .frame-file {
          transform: none;
        }
      }
    }

    .quote-panel {
      transform: none;
    }

    .vertical-decor {
      display: none;
    }

    .quote-panel {
      bottom: clamp(92px, 13vh, 128px);
      bottom: clamp(92px, 13svh, 128px);
      padding: 0 20px;
    }

    .container-mid {
      .mobile-scroll-hint {
        position: absolute;
        z-index: 5;
        left: 50%;
        bottom: 16px;
        transform: translateX(-50%);
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        padding: 6px 12px;
        border: none;
        background: transparent;
        color: rgba(255, 255, 255, 0.48);
        font-family: var(--font-serif);
        font-size: 10px;
        letter-spacing: 0.26em;
        cursor: pointer;

        svg {
          animation: mobile-scroll-bounce 1.8s ease-in-out infinite;
        }
      }

      .code-wrap :deep(.mac-window) {
        font-size: 11.5px;
      }

      .code-wrap :deep(.code-body) {
        /* 移动端卡片即整屏，代码居中更像编辑器 */
        justify-content: safe center;
        /* 底部补 48px 抵消框架层标题栏，让代码中心落在屏幕中心；上下必须对称 */
        padding: 0 16px 48px;
      }

      p.subline {
        font-size: min(4.6vw, 24px);
        line-height: 1.6em;
        margin: 0;
        padding: 0 28px;

        &::before,
        &::after {
          font-size: 1.7em;
        }
      }
    }
  }

  .contact-footer {
    padding-bottom: 30px;
  }

  .contact-copy {
    padding: 4px 10px;
    font-size: 11px;
  }

  .content-area {
    margin-left: 0;
    width: 100%;

    .content-area-inner {
      width: 100%;
      padding: 0 20px;
      transform: none;
    }
  }

  #work {
    display: flex;
    flex-direction: column;
    max-width: 530px;
    min-height: auto;
    padding: 0 0 48px;

    .works-title {
      order: -1;
      position: sticky;
      top: 0;
      z-index: 300;
      justify-content: flex-start;
      margin: 0 -20px 18px;
      padding: 14px 20px;
      background: rgba(255, 255, 255, 0.86);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(0, 0, 0, 0.06);

      .works-title-inner {
        position: static;
        transform: translateY(8px);
        width: 100%;
        flex-direction: row;
        align-items: center;
        gap: 10px;
      }

      &.is-visible .works-title-inner {
        transform: translateY(0);
      }

      .title-line {
        width: 28px;
        height: 1px;

        &:first-child {
          background: linear-gradient(to right, transparent, rgba(0, 0, 0, 0.2));
        }

        &:last-child {
          background: linear-gradient(to right, rgba(0, 0, 0, 0.2), transparent);
        }
      }

      .works-en {
        display: none;
      }

      h3.headline {
        writing-mode: horizontal-tb;
        text-orientation: mixed;
        font-size: 15px;
        letter-spacing: 0.18em;
        line-height: normal;
        background-image: linear-gradient(
          to right,
          rgba(15, 16, 26, 0.92) 0%,
          rgba(15, 16, 26, 0.92) var(--work-progress-pct, 0%),
          rgba(15, 16, 26, 0.28) var(--work-progress-pct, 0%),
          rgba(15, 16, 26, 0.28) 100%
        );
      }
    }
  }

  #work .showcase .item {
    aspect-ratio: auto;
    height: min(49vw, 220px);
    max-height: none;
    margin-bottom: 3vh;

    &:hover .info .container-mid {
      transform: none;
    }

    .device-badges {
      top: 8px;
      right: 8px;

      .badge {
        font-size: 10px;
        padding: 1px 8px;
      }
    }

    .info {
      display: flex;
      align-items: flex-end;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, transparent 60%);
      padding: var(--fs-lg) var(--fs-lg) min(4vw, 18px);
      box-sizing: border-box;

      .container-mid {
        position: relative;
        top: 0;
        padding: 0;
        transform: none;

        h5 {
          margin-bottom: 4px;
        }

        .item-tags {
          gap: 4px;
          margin-top: 6px;

          span {
            padding: 1px 6px;
            font-size: 9px;
          }
        }
      }
    }
  }
}

/* 移动端短屏：压缩间距，避免代码区与引语挤在一起 */
@media (max-width: 767px) and (max-height: 700px) {
  .intro-panel {
    .quote-panel {
      bottom: 66px;
    }

    .container-mid {
      .mobile-scroll-hint {
        bottom: 8px;
      }
      .code-wrap :deep(.code-body) {
        /* 与主断点一致：底部只补 48px 抵消标题栏，避免居中整体偏上 */
        padding: 0 16px 48px;
      }

      .code-wrap :deep(.code-body pre) {
        font-size: 10.5px;
        line-height: 1.7;
      }

      p.subline {
        font-size: min(4.4vw, 18px);
        line-height: 1.5;
      }
    }
  }
}

@keyframes mobile-scroll-bounce {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.55;
  }
  50% {
    transform: translateY(4px);
    opacity: 1;
  }
}

/* 减少动效偏好：关闭主要动画与过渡 */
@media (prefers-reduced-motion: reduce) {
  .intro-panel,
  .intro-panel::before,
  .content-area,
  .animation-container,
  .item,
  .item .background-image,
  .item .info .container-mid,
  .work-link::after,
  .bgm-toggle {
    transition: none !important;
    animation: none !important;
  }

  .animation-container {
    opacity: 1 !important;
    transform: none !important;
  }

  .scroll-animated-from-right.revealed {
    animation: none !important;
  }

  .item:hover .work-link::after {
    display: none;
  }

  .bgm-bars i,
  .typewriter-cursor,
  .mobile-scroll-hint svg {
    animation: none !important;
  }

  .typewriter-cursor {
    opacity: 1;
  }
}
</style>