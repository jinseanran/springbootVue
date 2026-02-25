<template>
  <div class="profile">
    <el-row :gutter="30">
      <el-col :xs="24" :md="8">
        <el-card class="info-card">
          <div class="avatar-section">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload"
              :action="uploadUrl"
              :headers="uploadHeaders"
            >
              <el-avatar :size="100" :src="getFullImageUrl(userInfo?.avatar || '/default-avatar.jpg')" />
              <div class="avatar-tip">点击更换头像</div>
            </el-upload>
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
        <el-card>
          <template #header>
            <div class="card-header">
              <span>个人信息</span>
            </div>
          </template>
          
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
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import request from '@/utils/request'

const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)
const userInfo = ref(null)

const uploadUrl = computed(() => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api'
  return baseUrl + '/file/upload'
})

const uploadHeaders = computed(() => {
  return {
    'Authorization': 'Bearer ' + userStore.token
  }
})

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

const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleAvatarSuccess = async (response, file) => {
  console.log('上传响应:', response)
  let avatarUrl = ''
  if (response.code === 200 || response.code === 0) {
    if (response.data) {
      avatarUrl = response.data.url || response.data
    } else if (response.url) {
      avatarUrl = response.url
    }
  }
  
  if (!avatarUrl) {
    ElMessage.error('上传失败，请重试')
    return
  }
  
  form.avatar = avatarUrl
  if (userInfo.value) {
    userInfo.value.avatar = avatarUrl
  }
  
  try {
    await request.put('/user/update', { avatar: avatarUrl })
    userStore.setUserInfo({ ...userStore.userInfo, avatar: avatarUrl })
    ElMessage.success('头像更新成功!')
  } catch (error) {
    console.error('更新用户信息失败:', error)
    ElMessage.error('更新失败')
  }
}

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

      .avatar-uploader {
        cursor: pointer;
        display: inline-block;

        :deep(.el-upload) {
          border: 2px dashed var(--el-border-color);
          border-radius: 50%;
          transition: all 0.3s ease;
          background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
          
          &:hover {
            border-color: var(--el-color-primary);
            background: linear-gradient(135deg, #ecf5ff 0%, #d9ecff 100%);
          }
        }

        .avatar-tip {
          margin-top: 12px;
          font-size: 14px;
          color: #409EFF;
          font-weight: 500;
        }
      }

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
