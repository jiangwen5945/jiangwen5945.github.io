<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useThrottleFn } from '@vueuse/core'
import CodeCard from '@/components/CodeCard.vue'
import IframeModal from '@/components/IframeModal.vue'

const baseUrl = import.meta.env.BASE_URL

const preloaderHide = ref(false)
const worksReady = ref(false)
const showTerminal = ref(false)

const typewriterText = ref('')

const hoverClass = ref('')

const works = [
  {
    title: 'code-lab',
    desc: '代码实验室',
    img: `${baseUrl}img/work/item-1.webp`,
    url: `${baseUrl}zendo`,
    platforms: ['pc']
  },
  {
    title: 'my-blog',
    desc: '个人博客',
    img: `${baseUrl}img/work/item-2.webp`,
    url: 'https://jiangwen.site/blog',
    platforms: ['pc', 'app']
  },
  {
    title: 'xiamao-mall',
    desc: '电商网站',
    img: `${baseUrl}img/work/item-4.webp`,
    url: 'https://xiamao-mall.jiangwen.site',
    platforms: ['pc']
  },
  {
    title: 'xiamao-admin',
    desc: '后台管理系统',
    img: `${baseUrl}img/work/item-3.webp`,
    url: 'https://xiamao-admin.jiangwen.site',
    platforms: ['pc']
  },
  {
    title: 'live-dashboard',
    desc: '实时数据大屏展示',
    img: `${baseUrl}img/work/item-5.webp`,
    url: 'https://xiamao-dashboard.jiangwen.site',
    platforms: ['pc']
  }
]

const contactInfo = {
  phone: '17759795597',
  email: 'jiangwen5945@gmail.com'
}

const aboutCode = `const developer = {
  name: 'jiangwen',
  role: '前端工程师',
  skill: ['HTML', 'JS', 'CSS'],
  contact: {
    email: '${contactInfo.email}',
    phone: '${contactInfo.phone}'
  },
  sayHello() {
    return '欢迎来到我的代码实验室🧪'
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

const breakpointHandler = () => {
  isMobile.value = window.innerWidth < 768
}

function showToast(msg) {
  const el = document.createElement('div')
  el.textContent = msg
  el.className = 'toast-message'
  Object.assign(el.style, {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    background: 'rgba(0,0,0,0.75)',
    color: '#fff',
    padding: '12px 24px',
    borderRadius: '8px',
    fontFamily: 'var(--font-primary, serif)',
    zIndex: 9999,
    fontSize: '14px',
    lineHeight: '1.4',
    textAlign: 'center',
    pointerEvents: 'none',
    transition: 'opacity 0.3s'
  })
  document.body.appendChild(el)
  setTimeout(() => {
    el.style.opacity = '0'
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
    window.open('https://jiangwen.site/terminal-portfolio/', '_blank')
  } else {
    showTerminal.value = true
  }
}

let observer = null
let mouseMoveHandler = null
let mouseLeaveHandler = null
let scrollRaf = 0
let scrollHandler = null

// 作品卡片滚动出入视窗时按可见比例轻微缩放
function updateCardScale() {
  const viewport = window.innerHeight
  document.querySelectorAll('#work .showcase .item').forEach((el) => {
    const rect = el.getBoundingClientRect()
    const height = rect.height || 1
    const visible = Math.max(0, Math.min(rect.bottom, viewport) - Math.max(rect.top, 0))
    const ratio = Math.min(1, visible / height)
    const scale = 0.8 + 0.2 * Math.min(1, ratio / 0.85)
    el.style.setProperty('--card-scale', scale.toFixed(3))
  })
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
          el.style.animationDelay = `${step * 260}ms`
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
  const wait = Math.max(120, preloaderDoneAt - Date.now()) + 200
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
  if (document.readyState === 'complete') {
    handlePageLoaded()
  } else {
    window.addEventListener('load', handlePageLoaded, { once: true })
  }

  timers.push(setTimeout(() => {
    document.querySelectorAll('#intro .animation-container').forEach((el) => {
      const delay = parseInt(el.getAttribute('data-animation-delay') || '0')
      timers.push(setTimeout(() => {
        el.classList.add('run-animation')
      }, delay))
    })
  }, 200))

  // 左侧动画：200ms 启动 + 300ms 延迟 + 500ms 过渡，结束后再通知右侧入场
  timers.push(setTimeout(() => {
    leftAnimationsDone = true
    tryRevealWorks()
  }, 1050))

  timers.push(setTimeout(() => {
    const lines = 
      [
        '以前用 Ctrl+C / V 缝合代码',
        '现在靠 Prompt 许愿编程...'
      ]
    let lineIdx = 0
    let charIdx = 0

    const typeNext = () => {
      if (lineIdx >= lines.length) return
      if (charIdx < lines[lineIdx].length) {
        // 换行和下一行首字符一起写入，避免尾部单独出现 <br> 把光标挤到空行再回弹
        if (charIdx === 0 && lineIdx > 0) {
          typewriterText.value += '<br>'
        }
        typewriterText.value += lines[lineIdx][charIdx]
        charIdx++
        timers.push(setTimeout(typeNext, 80 + Math.random() * 40))
      } else {
        lineIdx++
        charIdx = 0
        timers.push(setTimeout(typeNext, 500))
      }
    }
    typeNext()
  }, 550))

  const isDesktop = window.innerWidth >= 768
  if (isDesktop) {
    mouseMoveHandler = useThrottleFn((e) => {
      const split = window.innerWidth / 2
      const x = e.clientX
      const current = hoverClass.value

      // 在分界线附近留出缓冲带，避免鼠标轻微晃动导致左右栏反复切换
      const HYSTERESIS = 56
      if (!current) {
        hoverClass.value = x < split ? 'hover-left' : 'hover-right'
      } else if (current === 'hover-left' && x > split + HYSTERESIS) {
        hoverClass.value = 'hover-right'
      } else if (current === 'hover-right' && x < split - HYSTERESIS) {
        hoverClass.value = 'hover-left'
      }
    }, 100)
    mouseLeaveHandler = () => {
      hoverClass.value = ''
    }
    document.addEventListener('mousemove', mouseMoveHandler)
    document.documentElement.addEventListener('mouseleave', mouseLeaveHandler)
  }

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
  }
  if (observer) {
    observer.disconnect()
  }
  window.removeEventListener('resize', breakpointHandler)
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler)
    window.removeEventListener('resize', scrollHandler)
  }
  if (scrollRaf) cancelAnimationFrame(scrollRaf)
})
</script>

<template>
  <div :class="['home', hoverClass]">
    <div :class="['preloader', { 'hide-preloader': preloaderHide }]">
      <div class="spinner"></div>
    </div>

    <IframeModal :visible="showTerminal" src="https://jiangwen.site/terminal-portfolio/" @close="showTerminal = false" />

    <!-- 左侧：第一屏内容 -->
    <aside id="intro" class="intro-panel">
      <div class="vertical-decor" aria-hidden="true">
        <span class="decor-line"></span>
        <span class="decor-text">JiangWen · Front-end Engineer · Portfolio</span>
      </div>
      <div class="container-mid">
        <div class="animation-container animation-fade-down cursor-pointer code-wrap" data-animation-delay="300" @click="handleCodeCardClick">
          <CodeCard :code="aboutCode" />
        </div>
        <div class="animation-container animation-fade-left" data-animation-delay="300">
          <p class="subline">
            <span class="subline-divider" aria-hidden="true"></span>
            <span v-html="typewriterText"></span
            ><span class="typewriter-cursor">|</span>
          </p>
        </div>
      </div>
    </aside>

    <!-- 右侧：第三屏「我的作品」 -->
    <div class="content-area">
      <div class="content-area-inner">
        <section id="work">
          <div class="showcase">
            <div v-for="item in works" :key="item.title" class="item scroll-animated-from-right" v-hover3d>
              <div class="work-link" @click="handleWorkClick(item)">
                <div class="info">
                  <div class="container-mid">
                    <h5>{{ item.title }}</h5>
                    <p>{{ item.desc }}</p>
                  </div>
                </div>
                <div
                  class="background-image"
                  :style="{ backgroundImage: `url(${item.img})` }"
                ></div>
              </div>
              <div class="device-badges">
                <span v-for="p in item.platforms" :key="p" class="badge">
                  {{ p === 'pc' ? 'PC' : 'App' }}
                </span>
              </div>
            </div>
          </div>
          <div class="works-title" :class="{ 'is-visible': worksReady }">
            <div class="works-title-inner">
              <span class="title-line"></span>
              <h3 class="headline">我的作品</h3>
              <span class="title-line"></span>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
:global(body) {
  margin: 0;
  padding: 0;
}

.home {
  --font-primary: 'Arapey', serif;
  --font-heading: 'Abril Fatface', cursive;
  --color-black: #000;
  --color-white: #fff;
  --color-dark: #111;
  --color-overlay: #00000097;
  --fs-lg: min(5.333vw, 24px);
  font-family: var(--font-primary);
  font-weight: 300;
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
    font-weight: normal;
    letter-spacing: 0.05em;
    color: var(--color-black);
  }

  h3 {
    font-size: min(7.467vw, 33.6px);
  }
  h5 {
    font-size: var(--fs-lg);
  }

  a,
  .work-link {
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
    height: 0;
    transition: 0.4s ease 0.1s;

    .spinner {
      opacity: 0;
      transition: 0.3s ease;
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

/* 左侧：第一屏（固定，黑底白字与右侧形成对比） */
.intro-panel {
  position: fixed;
  z-index: 10;
  top: 0;
  left: 0;
  width: 50%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 0;
  overflow: hidden;
  background-color: #0b0b0c;
  color: var(--color-white);
  transition: width 0.5s ease;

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

    .decor-line {
      width: 1px;
      height: 56px;
      background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.35));
    }

    .decor-text {
      writing-mode: vertical-rl;
      text-orientation: mixed;
      white-space: nowrap;
      font-family: var(--font-primary);
      font-size: 13px;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.4);
    }
  }

  .container-mid {
    position: relative;
    width: 100%;
    height: 100%;
    max-width: none;
    display: flex;
    flex-direction: column;
    align-items: stretch;

    .code-wrap {
      width: 100%;
      height: 100%;
      flex: 1;
      min-height: 0;

      :deep(.card) {
        width: 100%;
        height: 100%;
        max-width: none;
        border: none;
        border-radius: 0;
        box-shadow: none !important;
        transform: none !important;
        transition: none;
      }

      :deep(.mac-window) {
        display: flex;
        flex-direction: column;
        height: 100%;
        border-radius: 0;
        font-size: 14px;
        background-color: #15151f;
        transition: background-color 0.3s ease;
      }

      :deep(.title-bar) {
        flex-shrink: 0;
        padding: 14px 20px;
        background: rgba(255, 255, 255, 0.03);
        cursor: pointer;
        transition: background 0.2s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.07);
        }
      }

      :deep(.code-body) {
        flex: 1;
        min-height: 0;
        aspect-ratio: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px clamp(28px, 4vw, 56px) 150px;
        overflow: auto;
      }

      :deep(.code-body pre) {
        font-size: 14px;
        line-height: 1.9;
      }
    }

    p.subline {
      position: absolute;
      left: 0;
      right: 0;
      bottom: clamp(28px, 7vh, 64px);
      z-index: 2;
      box-sizing: border-box;
      font-size: min(2.8vw, 19px);
      line-height: 1.7em;
      margin: 0;
      padding: 0 clamp(52px, 4vw, 72px);
      text-align: center;
      color: var(--color-white);

      .subline-divider {
        position: absolute;
        top: -24px;
        left: 50%;
        transform: translateX(-50%);
        width: 34px;
        height: 1px;
        background: rgba(255, 255, 255, 0.28);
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

/* 入场动画 */
.animation-container {
  transition: 0.5s ease;

  display: flex;
  justify-content: center;
  width: 100%;

  &.cursor-pointer {
    cursor: pointer;
  }

  &.animation-fade-up {
    transform: translateY(10vh);
    opacity: 0;

    &.run-animation {
      transform: translateY(0);
      opacity: 1;
    }
  }

  &.animation-fade-down {
    transform: translateY(-10vh);
    opacity: 0;

    &.run-animation {
      transform: translateY(0);
      opacity: 1;
    }
  }

  &.animation-fade-left {
    transform: translateX(10vh);
    opacity: 0;

    &.run-animation {
      transform: translateX(0);
      opacity: 1;
    }
  }

}

/* 打字机光标 */
.typewriter-cursor {
  display: inline-block;
  margin-left: 2px;
  color: var(--color-white);
  animation: cursor-blink 0.8s step-end infinite;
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

/* 右侧内容区域 */
.content-area {
  position: relative;
  margin-left: 50%;
  width: 50%;
  box-sizing: border-box;
  background-color: #fff;
  background-image:
    linear-gradient(to right, rgba(0, 0, 0, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.04) 1px, transparent 1px);
  background-size: 32px 32px;
  transition:
    margin-left 0.5s ease,
    width 0.5s ease,
    background-color 0.5s ease;

  .content-area-inner {
    position: relative;
    width: 100%;
    padding: 0 clamp(24px, 3vw, 48px);
    box-sizing: border-box;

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
      gap: 14px;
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
        background: linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.2));
      }

      &:last-child {
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.2), transparent);
      }
    }

    h3.headline {
      writing-mode: vertical-rl;
      text-orientation: upright;
      font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.42em;
      line-height: 1;
      color: rgba(0, 0, 0, 0.45);
      margin: 0;
      padding: 0;
      white-space: nowrap;
    }
  }
}

#work .showcase .item {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: min(49vw, 220px);
  margin-bottom: 5.5vh;
  cursor: pointer;
  border-radius: var(--fs-lg);
  background: var(--color-dark);
  box-shadow: 0 0 0 rgba(0, 0, 0, 0);
  transform-origin: center center;
  scale: var(--card-scale, 1);
  transition:
    box-shadow 0.35s ease,
    transform 0.35s ease;

  &:hover {
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.16);

    .background-image {
      transform: scale(1.04);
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
      to top,
      rgba(0, 0, 0, 0.72) 0%,
      rgba(0, 0, 0, 0.26) 45%,
      rgba(0, 0, 0, 0) 72%
    );
    transition: background 0.3s ease;

    .container-mid {
      position: absolute;
      top: 50%;
      left: 0;
      width: 100%;
      padding: 0 min(16vw, 72px);
      transform: translateY(-50%);
      box-sizing: border-box;

      h5 {
        color: var(--color-white);
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      }

      p {
        position: relative;
        letter-spacing: 0.025em;
        font-size: min(4vw, 16px);
        opacity: 0.88;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      }
    }
  }

  &:hover {
    .info {
      background: var(--color-overlay);
    }
  }

  .work-link {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    overflow: hidden;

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

  &:hover .work-link::after {
    transform: translateX(300%) skewX(-18deg);
    transition: transform 0.85s ease;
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
    transition: transform 0.6s ease;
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
      background: rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(4px);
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

/* 鼠标移到左侧：左栏展开并略微提亮，右栏收缩 */
.hover-left {
  .intro-panel {
    width: 65%;
    background-color: #141419;

    .code-wrap :deep(.mac-window) {
      background-color: #1c1c2a;
    }

    .code-wrap :deep(.title-bar) {
      background: rgba(255, 255, 255, 0.07);
    }
  }

  .content-area {
    margin-left: 65%;
    width: 35%;
  }
}

/* 鼠标移到右侧：左栏收缩，右栏展开 */
.hover-right {
  .intro-panel {
    width: 35%;

    .code-wrap :deep(.code-body) {
      padding-left: 32px;
      padding-right: 24px;
    }
  }

  .content-area {
    margin-left: 35%;
    width: 65%;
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
  .intro-panel {
    position: relative;
    width: 100%;
    height: 100vh;
    min-height: 100vh;
    padding: 0;
    overflow: hidden;

    .vertical-decor {
      display: none;
    }

    .container-mid {
      max-width: none;
      height: 100%;

      .code-wrap :deep(.card) {
        width: 100%;
        height: 100%;
      }

      .code-wrap :deep(.mac-window) {
        font-size: 11.5px;
      }

      .code-wrap :deep(.code-body) {
        padding: 28px 16px 150px;
      }

      p.subline {
        font-size: min(4.6vw, 24px);
        line-height: 1.6em;
        margin: 0;
        padding: 0 28px;
        bottom: 28px;

        &::before,
        &::after {
          font-size: 1.7em;
        }
      }
    }
  }

  .content-area {
    margin-left: 0;
    width: 100%;

    .content-area-inner {
      padding: 0 20px;
    }
  }

  #work {
    display: flex;
    flex-direction: column;
    max-width: 530px;
    min-height: auto;
    padding: 24px 0 48px;

    .works-title {
      order: -1;
      justify-content: flex-start;
      margin-bottom: 1.2em;

      .works-title-inner {
        position: static;
        transform: translateY(8px);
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

      h3.headline {
        writing-mode: horizontal-tb;
        text-orientation: mixed;
        font-size: 15px;
        letter-spacing: 0.18em;
        line-height: normal;
        color: rgba(0, 0, 0, 0.45);
      }
    }
  }

  #work .showcase .item {
    margin-bottom: 3vh;

    .device-badges {
      top: 8px;
      right: 8px;

      .badge {
        font-size: 10px;
        padding: 1px 8px;
      }
    }

    .info {
      bottom: 0;
      left: 0;
      width: 100%;
      display: flex;
      align-items: flex-end;
      clip-path: none;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, transparent 60%);
      padding: var(--fs-lg) var(--fs-lg) min(4vw, 18px);
      box-sizing: border-box;

      .container-mid {
        position: relative;
        top: 0;
        width: 100%;
        padding: 0;
        transform: none;

        h5 {
          margin-bottom: 4px;
          transform: none;
          opacity: 1;
        }

        p {
          padding-left: 0;
          transform: none;
          opacity: 1;

          &::before {
            display: none;
          }
        }
      }
    }
  }
}
</style>