<template>
  <el-container class="layout-container">
    <el-header class="header">
      <div class="header-left">
        <h2>公益捐赠管理系统</h2>
      </div>
      <div class="header-right">
        <el-button :icon="userStore.isDark ? Sunny : Moon" @click="userStore.toggleTheme()" circle />
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <el-avatar :size="36" :src="getFullImageUrl(userStore.userInfo?.avatar)" />
            <span>{{ userStore.userInfo?.realName || userStore.userInfo?.username }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon>
                个人中心
              </el-dropdown-item>
              <el-dropdown-item command="logout" divided>
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-container>
      <el-aside width="220px" class="aside">
        <el-menu
          :default-active="activeMenu"
          router
          background-color="#1E40AF"
          text-color="#ffffff"
          active-text-color="#ffffff"
        >
          <el-menu-item index="/app/projects">
            <el-icon><Box /></el-icon>
            <span>捐赠项目</span>
          </el-menu-item>
          <el-menu-item index="/app/my-donations">
            <el-icon><Document /></el-icon>
            <span>我的捐赠</span>
          </el-menu-item>
          <el-menu-item index="/app/profile">
            <el-icon><User /></el-icon>
            <span>个人中心</span>
          </el-menu-item>
          <template v-if="userStore.userInfo?.role === 1">
            <el-menu-item index="/app/admin/projects">
              <el-icon><Setting /></el-icon>
              <span>项目管理</span>
            </el-menu-item>
            <el-menu-item index="/app/admin/statistics">
              <el-icon><DataLine /></el-icon>
              <span>数据统计</span>
            </el-menu-item>
            <el-menu-item index="/app/admin/users">
              <el-icon><UserFilled /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="/app/admin/settings">
              <el-icon><Tools /></el-icon>
              <span>系统设置</span>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/user'
import { Moon, Sunny, User, SwitchButton, Box, Document, Setting, DataLine, UserFilled, Tools } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const getFullImageUrl = (url) => {
  if (!url) return ''
  const urlStr = String(url)
  if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
    return urlStr
  }
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api'
  return baseUrl + urlStr
}

const activeMenu = computed(() => route.path)

const handleCommand = async (command) => {
  if (command === 'profile') {
    router.push('/app/profile')
  } else if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      userStore.logout()
      ElMessage.success('退出成功')
      router.push('/login')
    } catch {
    }
  }
}
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
}

.header {
  background-color: var(--white);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;

  .header-left h2 {
    color: #1E40AF;
    margin: 0;
    font-size: 20px;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 16px;

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      color: var(--text-color);
    }
  }
}

.aside {
  background-color: #1E40AF;
  border-right: 1px solid var(--border-color);
}

.main {
  background-color: var(--bg-color);
  padding: 24px;
  overflow-y: auto;
}
</style>
