import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))
  const isDark = ref(localStorage.getItem('isDark') === 'true')

  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  const toggleTheme = () => {
    isDark.value = !isDark.value
    localStorage.setItem('isDark', isDark.value)
    if (isDark.value) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const initTheme = () => {
    if (isDark.value) {
      document.documentElement.classList.add('dark')
    }
  }

  return {
    token,
    userInfo,
    isDark,
    setToken,
    setUserInfo,
    logout,
    toggleTheme,
    initTheme
  }
})
