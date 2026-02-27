<template>
  <div class="profile">
    <el-row :gutter="30">
      <el-col :xs="24" :md="8">
        <el-card class="info-card">
          <div class="avatar-section">
            <el-avatar :size="100" :src="getFullImageUrl(userInfo?.avatar)" />
            <h3>{{ userInfo?.realName || userInfo?.username }}</h3>
            <el-tag :type="userInfo?.role === 1 ? 'danger' : 'primary'">
              {{ userInfo?.role === 1 ? '管理员' : '普通用户' }}
            </el-tag>
          </div>
          <el-divider />
          <div class="stats-section">
            <div class="stat-item">
              <span class="label">累计捐赠</span>
              <span class="value">¥{{ userInfo?.totalDonation?.toLocaleString() || 0 }}</span>
            </div>
            <div class="stat-item">
              <span class="label">注册时间</span>
              <span class="value">{{ userInfo?.registrationDate?.split('T')[0] }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :md="16">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="个人信息" name="info">
            <el-card>
              <el-form :model="form" ref="formRef" label-width="100px">
                <el-form-item label="用户名">
                  <el-input v-model="form.username" disabled />
                </el-form-item>
                <el-form-item label="真实姓名">
                  <el-input v-model="form.realName" placeholder="请输入真实姓名" />
                </el-form-item>
                <el-form-item label="手机号">
                  <el-input v-model="form.phone" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="邮箱">
                  <el-input v-model="form.email" placeholder="请输入邮箱" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleSave" :loading="loading">
                    保存修改
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-tab-pane>
          
          <el-tab-pane label="修改密码" name="password">
            <el-card>
              <el-form :model="passwordForm" ref="passwordFormRef" label-width="100px">
                <el-form-item label="原密码">
                  <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码" show-password />
                </el-form-item>
                <el-form-item label="新密码">
                  <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" show-password />
                </el-form-item>
                <el-form-item label="确认密码">
                  <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请再次输入新密码" show-password />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleChangePassword" :loading="passwordLoading">
                    修改密码
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import request from '@/utils/request'

const userStore = useUserStore()
const formRef = ref(null)
const passwordFormRef = ref(null)
const loading = ref(false)
const passwordLoading = ref(false)
const userInfo = ref(null)
const activeTab = ref('info')

const getFullImageUrl = (url) => {
  if (!url) return ''
  const urlStr = String(url)
  if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
    return urlStr
  }
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api'
  return baseUrl + urlStr
}

const form = reactive({
  username: '',
  realName: '',
  phone: '',
  email: '',
  avatar: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const loadUserInfo = async () => {
  try {
    const res = await request.get('/user/info')
    userInfo.value = res.data
    Object.assign(form, {
      username: res.data.username,
      realName: res.data.realName,
      phone: res.data.phone,
      email: res.data.email,
      avatar: res.data.avatar
    })
  } catch (error) {
    console.error(error)
  }
}

const handleSave = async () => {
  loading.value = true
  try {
    await request.put('/user/update', {
      realName: form.realName,
      phone: form.phone,
      email: form.email
    })
    ElMessage.success('保存成功')
    userStore.setUserInfo({ ...userStore.userInfo, ...form })
    await loadUserInfo()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleChangePassword = async () => {
  if (!passwordForm.oldPassword) {
    ElMessage.warning('请输入原密码')
    return
  }
  if (!passwordForm.newPassword) {
    ElMessage.warning('请输入新密码')
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }
  if (passwordForm.newPassword.length < 6) {
    ElMessage.warning('新密码长度不能少于6位')
    return
  }

  passwordLoading.value = true
  try {
    await request.put('/user/change-password', {
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    ElMessage.success('密码修改成功，请重新登录')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    userStore.logout()
  } catch (error) {
    console.error(error)
  } finally {
    passwordLoading.value = false
  }
}

onMounted(() => {
  loadUserInfo()
})
</script>

<style scoped lang="scss">
.profile {
  .info-card {
    .avatar-section {
      text-align: center;
      padding: 20px 0;

      h3 {
        margin: 16px 0 8px 0;
        color: var(--text-color);
      }
    }

    .stats-section {
      .stat-item {
        display: flex;
        justify-content: space-between;
        padding: 12px 0;
        
        .label {
          color: var(--text-secondary);
        }
        
        .value {
          font-weight: bold;
          color: #1E40AF;
        }
      }
    }
  }

  .card-header {
    font-weight: bold;
    color: #1E40AF;
  }
}
</style>
