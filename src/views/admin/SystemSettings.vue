<template>
  <div class="system-settings">
    <el-card>
      <template #header>
        <span>系统设置</span>
      </template>
      
      <el-form :model="form" label-width="120px">
        <el-form-item label="首页背景图片">
          <div class="background-upload">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :before-upload="beforeUpload"
              :http-request="handleUpload"
            >
              <img v-if="form.homeBackground" :src="getFullImageUrl(form.homeBackground)" class="background-preview" />
              <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
            </el-upload>
            <div class="upload-tips">
              <el-button type="primary" @click="saveBackground" :loading="saving">保存设置</el-button>
              <el-button @click="clearBackground">恢复默认</el-button>
            </div>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getHomeBackground, setHomeBackground } from '@/api/systemConfig'
import request from '@/utils/request'

const form = ref({
  homeBackground: ''
})
const saving = ref(false)

const getFullImageUrl = (url) => {
  if (!url) return ''
  const urlStr = String(url)
  if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
    return urlStr
  }
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api'
  return baseUrl + urlStr
}

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return true
}

const handleUpload = async (options) => {
  const formData = new FormData()
  formData.append('file', options.file)

  try {
    const res = await request.post('/file/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    form.value.homeBackground = res.data
    ElMessage.success('图片上传成功，请点击保存')
  } catch (error) {
    ElMessage.error('图片上传失败')
  }
}

const loadBackground = async () => {
  try {
    const res = await getHomeBackground()
    if (res.data) {
      form.value.homeBackground = res.data
    }
  } catch (error) {
    console.error('加载背景图片失败', error)
  }
}

const saveBackground = async () => {
  if (!form.value.homeBackground) {
    ElMessage.warning('请先上传图片')
    return
  }

  saving.value = true
  try {
    await setHomeBackground(form.value.homeBackground)
    ElMessage.success('设置保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const clearBackground = () => {
  form.value.homeBackground = ''
}

onMounted(() => {
  loadBackground()
})
</script>

<style scoped lang="scss">
.system-settings {
  .background-upload {
    display: flex;
    align-items: flex-start;
    gap: 20px;

    .avatar-uploader {
      :deep(.el-upload) {
        border: 1px dashed var(--border-color);
        border-radius: 6px;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        transition: var(--transition);

        &:hover {
          border-color: var(--primary-color);
        }
      }
    }

    .background-preview {
      width: 400px;
      height: 200px;
      object-fit: cover;
      display: block;
      border-radius: 6px;
    }

    .avatar-uploader-icon {
      font-size: 28px;
      color: var(--text-secondary);
      width: 400px;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .upload-tips {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
  }
}
</style>
