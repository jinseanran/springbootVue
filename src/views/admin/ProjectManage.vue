<template>
  <div class="project-manage">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="项目状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="待审核" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
            <el-option label="已关闭" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadProjects">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="openDialog()">
            <el-icon><Plus /></el-icon>
            发布项目
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <el-table :data="projects" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="projectName" label="项目名称" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="targetAmount" label="目标金额" width="120">
          <template #default="{ row }">
            ¥{{ row.targetAmount?.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="currentAmount" label="已筹金额" width="120">
          <template #default="{ row }">
            <span style="color: #16A34A;">¥{{ row.currentAmount?.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="donorCount" label="捐赠人次" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 0" type="warning">待审核</el-tag>
            <el-tag v-else-if="row.status === 1" type="success">进行中</el-tag>
            <el-tag v-else-if="row.status === 2" type="info">已完成</el-tag>
            <el-tag v-else type="danger">已关闭</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="450">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="openDialog(row)">编辑</el-button>
            <el-button type="success" size="small" link @click="openCoverDialog(row)">更换封面</el-button>
            <el-button type="warning" size="small" link @click="openThankDialog(row)">感谢留言</el-button>
            <el-button v-if="row.status === 0" type="success" size="small" link @click="updateStatus(row.id, 1)">审核通过</el-button>
            <el-button v-if="row.status === 1" type="info" size="small" link @click="updateStatus(row.id, 2)">完成</el-button>
            <el-button type="danger" size="small" link @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadProjects"
        @current-change="loadProjects"
        style="margin-top: 20px; justify-content: center;"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑项目' : '发布项目'" width="700px">
      <el-form :model="form" ref="formRef" :rules="rules" label-width="100px">
        <el-form-item label="项目封面" prop="coverImage">
          <el-upload
            class="cover-uploader"
            :show-file-list="false"
            :on-success="handleCoverSuccess"
            :before-upload="beforeCoverUpload"
            :action="uploadUrl"
            :headers="uploadHeaders"
          >
            <img v-if="form.coverImage" :src="getFullImageUrl(form.coverImage)" class="cover-image" />
            <el-icon v-else class="cover-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">点击上传项目封面图片，建议尺寸 800x400</div>
        </el-form-item>
        <el-form-item label="项目名称" prop="projectName">
          <el-input v-model="form.projectName" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="项目分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%;">
            <el-option label="教育助学" value="教育助学" />
            <el-option label="医疗救助" value="医疗救助" />
            <el-option label="扶贫济困" value="扶贫济困" />
            <el-option label="环保公益" value="环保公益" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标金额" prop="targetAmount">
          <el-input-number v-model="form.targetAmount" :min="1" :precision="2" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入项目描述" />
        </el-form-item>
        <el-form-item label="受益人" prop="beneficiary">
          <el-input v-model="form.beneficiary" placeholder="请输入受益人" />
        </el-form-item>
        <el-form-item label="项目地点" prop="location">
          <el-input v-model="form.location" placeholder="请输入项目地点" />
        </el-form-item>
        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker v-model="form.startDate" type="date" placeholder="请选择" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker v-model="form.endDate" type="date" placeholder="请选择" style="width: 100%;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="thankDialogVisible" title="发布感谢留言" width="600px">
      <el-form :model="thankForm" ref="thankFormRef" label-width="100px">
        <el-form-item label="项目名称">
          <el-input v-model="thankForm.projectName" disabled />
        </el-form-item>
        <el-form-item label="感谢留言">
          <el-input 
            v-model="thankForm.thankMessage" 
            type="textarea" 
            :rows="6" 
            placeholder="请输入感谢留言内容" 
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="thankDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleThankSubmit" :loading="thankSubmitting">发布</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="coverDialogVisible" title="更换项目封面" width="500px">
      <div class="cover-dialog-content">
        <div class="current-cover">
          <div class="cover-label">当前封面：</div>
          <img v-if="coverForm.coverImage" :src="getFullImageUrl(coverForm.coverImage)" class="cover-preview" />
          <div v-else class="no-cover">暂无封面</div>
        </div>
        <el-divider />
        <div class="upload-section">
          <div class="upload-label">上传新封面：</div>
          <el-upload
            class="cover-uploader"
            :show-file-list="false"
            :on-success="handleNewCoverSuccess"
            :before-upload="beforeCoverUpload"
            :action="uploadUrl"
            :headers="uploadHeaders"
          >
            <img v-if="newCoverImage" :src="getFullImageUrl(newCoverImage)" class="cover-preview" />
            <el-icon v-else class="cover-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">建议尺寸 800x400，支持 JPG、PNG 格式</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="closeCoverDialog">取消</el-button>
        <el-button type="primary" @click="handleCoverSubmit" :loading="coverSubmitting" :disabled="!newCoverImage">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const loading = ref(false)
const submitting = ref(false)
const thankSubmitting = ref(false)
const coverSubmitting = ref(false)
const dialogVisible = ref(false)
const thankDialogVisible = ref(false)
const coverDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const thankFormRef = ref(null)
const projects = ref([])
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const newCoverImage = ref('')

const uploadUrl = computed(() => `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api'}/file/upload`)

const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${userStore.token}`
}))

const getFullImageUrl = (url) => {
  if (!url) return ''
  const urlStr = String(url)
  if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
    return urlStr
  }
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api'
  return baseUrl + urlStr
}

const searchForm = reactive({
  status: ''
})

const thankForm = reactive({
  id: null,
  projectName: '',
  thankMessage: ''
})

const coverForm = reactive({
  id: null,
  coverImage: ''
})

const form = reactive({
  id: null,
  projectName: '',
  category: '',
  targetAmount: null,
  description: '',
  beneficiary: '',
  location: '',
  startDate: null,
  endDate: null,
  coverImage: ''
})

const rules = {
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  targetAmount: [{ required: true, message: '请输入目标金额', trigger: 'blur' }],
  description: [{ required: true, message: '请输入项目描述', trigger: 'blur' }]
}

const beforeCoverUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB!')
    return false
  }
  return true
}

const handleCoverSuccess = (response) => {
  if (response.code === 0 || response.code === 200) {
    form.coverImage = response.data.url
    ElMessage.success('封面上传成功')
  } else {
    ElMessage.error(response.message || '封面上传失败')
  }
}

const loadProjects = async () => {
  loading.value = true
  try {
    const res = await request.get('/project/list', {
      params: {
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        status: searchForm.status
      }
    })
    projects.value = res.data.content
    total.value = res.data.totalElements
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const openDialog = (row = null) => {
  isEdit.value = !!row
  if (row) {
    Object.assign(form, { ...row })
  } else {
    Object.assign(form, {
      id: null,
      projectName: '',
      category: '',
      targetAmount: null,
      description: '',
      beneficiary: '',
      location: '',
      startDate: null,
      endDate: null,
      coverImage: ''
    })
  }
  dialogVisible.value = true
}

const openThankDialog = (row) => {
  thankForm.id = row.id
  thankForm.projectName = row.projectName
  thankForm.thankMessage = row.thankMessage || ''
  thankDialogVisible.value = true
}

const openCoverDialog = (row) => {
  coverForm.id = row.id
  coverForm.coverImage = row.coverImage || ''
  newCoverImage.value = ''
  coverDialogVisible.value = true
}

const closeCoverDialog = () => {
  coverDialogVisible.value = false
  newCoverImage.value = ''
}

const handleNewCoverSuccess = (response) => {
  if (response.code === 0 || response.code === 200) {
    newCoverImage.value = response.data.url
    ElMessage.success('封面上传成功')
  } else {
    ElMessage.error(response.message || '封面上传失败')
  }
}

const handleCoverSubmit = async () => {
  if (!newCoverImage.value) {
    ElMessage.warning('请先上传新封面')
    return
  }
  coverSubmitting.value = true
  try {
    await request.put('/project/update', {
      id: coverForm.id,
      coverImage: newCoverImage.value
    })
    ElMessage.success('封面更新成功')
    closeCoverDialog()
    loadProjects()
  } catch (error) {
    console.error(error)
  } finally {
    coverSubmitting.value = false
  }
}

const handleThankSubmit = async () => {
  thankSubmitting.value = true
  try {
    await request.put(`/project/thank/${thankForm.id}`, null, {
      params: {
        thankMessage: thankForm.thankMessage
      }
    })
    ElMessage.success('发布成功')
    thankDialogVisible.value = false
    loadProjects()
  } catch (error) {
    console.error(error)
  } finally {
    thankSubmitting.value = false
  }
}

const handleSubmit = async () => {
  await formRef.value.validate()
  submitting.value = true
  try {
    if (isEdit.value) {
      await request.put('/project/update', form)
      ElMessage.success('更新成功')
    } else {
      await request.post('/project/create', form)
      ElMessage.success('发布成功')
    }
    dialogVisible.value = false
    loadProjects()
  } catch (error) {
    console.error(error)
  } finally {
    submitting.value = false
  }
}

const updateStatus = async (id, status) => {
  try {
    await ElMessageBox.confirm('确定要修改状态吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await request.put('/project/update', { id, status })
    ElMessage.success('操作成功')
    loadProjects()
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await request.delete(`/project/delete/${id}`)
    ElMessage.success('删除成功')
    loadProjects()
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped lang="scss">
.project-manage {
  .search-card {
    margin-bottom: 20px;
  }
}

.cover-dialog-content {
  .current-cover {
    .cover-label {
      font-size: 14px;
      font-weight: bold;
      color: var(--text-color);
      margin-bottom: 12px;
    }

    .cover-preview {
      width: 100%;
      height: 220px;
      object-fit: contain;
      border-radius: 12px;
      border: 1px solid var(--el-border-color);
      background-color: #f5f7fa;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    }

    .no-cover {
      width: 100%;
      height: 220px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
      background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
      border-radius: 12px;
      border: 2px dashed var(--el-border-color);
      font-size: 14px;
    }
  }

  .upload-section {
    margin-top: 12px;

    .upload-label {
      font-size: 14px;
      font-weight: bold;
      color: var(--text-color);
      margin-bottom: 12px;
    }

    .upload-tip {
      font-size: 12px;
      color: #909399;
      margin-top: 8px;
      line-height: 1.6;
    }
  }
}

.cover-uploader {
  :deep(.el-upload) {
    border: 2px dashed var(--el-border-color);
    border-radius: 12px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: all 0.3s ease;
    width: 100%;
    height: 220px;
    background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
    
    &:hover {
      border-color: var(--el-color-primary);
      background: linear-gradient(135deg, #ecf5ff 0%, #d9ecff 100%);
    }
  }
}

.cover-uploader-icon {
  font-size: 36px;
  color: #8c939d;
  width: 100%;
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.3s ease;
}

.cover-uploader:hover .cover-uploader-icon {
  color: var(--el-color-primary);
}

.cover-preview {
  width: 100%;
  height: 220px;
  display: block;
  object-fit: contain;
  border-radius: 12px;
  background-color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.cover-image {
  width: 100%;
  height: 200px;
  display: block;
  object-fit: contain;
  border-radius: 8px;
  background-color: #f5f7fa;
}
</style>
