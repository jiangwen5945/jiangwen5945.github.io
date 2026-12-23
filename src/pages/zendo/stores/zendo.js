import { defineStore } from 'pinia'
import menus from '../router/menus'
// 暂时使用模拟登录，注释 Supabase 真实登录
// import { supabase } from '../utils/supabase'

const MOCK_USER_KEY = 'zendo_mock_user'

function createMockUser(email) {
  const localPart = email?.split('@')[0] || '用户'
  return {
    id: 'mock-user-001',
    email,
    user_metadata: {
      nickname: email === 'guest@example.com' ? '访客' : localPart,
      avatar_url: '',
    },
  }
}

let iconMap = {
  css: 'MagicStick',
  demo: 'Dish',
  element: 'Eleme',
  echarts: 'DataAnalysis',
  directives: 'Paperclip'
}

let menuList = menus.reduce((acc, item) => {
  let f_item = acc.find((e) => e.name === item.meta.category)
  if (!f_item) {
    if (item.meta.category === true) {
      acc.push({
        ...item,
        icon: item.meta.icon || 'Document',
      })
    } else {
      acc.push({
        name: item.meta.category,
        icon: item.meta.icon || iconMap[item.meta.category] || 'Folder',
        children: [item]
      })
    }
  } else {
    f_item.children.push(item)
  }
  return acc
}, [])

export const useZendoStore = defineStore('zendo', {
  state: () => ({
    isCollapse: false,
    menuList,
    notes: '123',
    navList: [
      {
        component: 'HomelView',
        icon: '',
        name: '首页',
        path: '/home'
      }
    ],
    hasSeenWelcome: true,
    hasSeenTour: true,
    userInfo: null,
    sessionReady: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.userInfo,
  },
  actions: {
    toggleCollapse(status) {
      if (status === 'collapse') {
        this.isCollapse = true
      } else {
        this.isCollapse = !this.isCollapse
      }
    },

    updateNavList(item) {
      console.log('更新导航栏数组数据', item);

      if (this.navList.map((e) => e.path).includes(item.path)) return
      this.navList.push(item)
    },

    closeNav(item) {
      console.log('closeNav', item)
      const navIndex = this.navList.findIndex((e) => e.path === item.path)
      this.navList.splice(navIndex, 1)
    },

    updateNotes(text){
      this.notes = text
    },

    setWelcomeSeen() {
      if (!this.userInfo?.id) return
      this.hasSeenWelcome = true
      localStorage.setItem(`zendo_hasSeenWelcome_${this.userInfo.id}`, 'true')
    },

    setTourSeen() {
      if (!this.userInfo?.id) return
      this.hasSeenTour = true
      localStorage.setItem(`zendo_hasSeenTour_${this.userInfo.id}`, 'true')
    },

    async initSession() {
      // ===== Supabase 真实登录（暂时注释）=====
      // const { data: { session } } = await supabase.auth.getSession()
      // if (session?.user) {
      //   this.setSession(session.user)
      // }

      // ===== 模拟登录：读取本地保存的模拟用户 =====
      try {
        const saved = localStorage.getItem(MOCK_USER_KEY)
        if (saved) {
          this.setSession(JSON.parse(saved))
        }
      } catch {
        localStorage.removeItem(MOCK_USER_KEY)
      }
      this.sessionReady = true
    },

    setSession(user) {
      if (user) {
        this.userInfo = {
          id: user.id,
          email: user.email,
          nickname: user.user_metadata?.nickname || user.email?.split('@')[0] || '用户',
          avatar: user.user_metadata?.avatar_url || '',
        }
        this.hasSeenWelcome = localStorage.getItem(`zendo_hasSeenWelcome_${user.id}`) === 'true'
        this.hasSeenTour = localStorage.getItem(`zendo_hasSeenTour_${user.id}`) === 'true'
      } else {
        this.userInfo = null
        this.hasSeenWelcome = true
        this.hasSeenTour = true
      }
    },

    async login(email, password) {
      // ===== Supabase 真实登录（暂时注释）=====
      // const { data, error } = await supabase.auth.signInWithPassword({
      //   email,
      //   password,
      // })
      // if (error) throw error
      // this.setSession(data.user)

      // ===== 模拟登录：任意邮箱和密码均可登录 =====
      if (!email || !password) {
        throw new Error('请输入邮箱和密码')
      }
      const mockUser = createMockUser(email)
      localStorage.setItem(MOCK_USER_KEY, JSON.stringify(mockUser))
      this.setSession(mockUser)
    },

    async logout() {
      // ===== Supabase 真实退出（暂时注释）=====
      // await supabase.auth.signOut()
      localStorage.removeItem(MOCK_USER_KEY)
      this.setSession(null)
      this.sessionReady = true
    },

    setupAuthListener() {
      // ===== Supabase 登录状态监听（暂时注释）=====
      // supabase.auth.onAuthStateChange((event, session) => {
      //   if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      //     this.setSession(session?.user || null)
      //   } else if (event === 'SIGNED_OUT') {
      //     this.userInfo = null
      //     this.sessionReady = false
      //   }
      // })
    }
  }
})
