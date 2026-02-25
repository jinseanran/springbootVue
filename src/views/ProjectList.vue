<template>
  <div class="project-list">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="项目分类">
          <el-select v-model="searchForm.category" placeholder="请选择" clearable>
            <el-option label="教育助学" value="教育助学" />
            <el-option label="医疗救助" value="医疗救助" />
            <el-option label="扶贫济困" value="扶贫济困" />
            <el-option label="环保公益" value="环保公益" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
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
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="20" class="project-grid">
      <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="project in projects" :key="project.id">
        <el-card class="project-card" shadow="hover" @click="goDetail(project.id)">
          <div class="project-image">
            <img :src="getFullImageUrl(project.coverImage || '/default-project.jpg')" :alt="project.projectName" />
            <el-tag v-if="project.status === 1" type="success" size="small" style="position: absolute; top: 10px; right: 10px;">进行中</el-tag>
            <el-tag v-else-if="project.status === 2" type="info" size="small" style="position: absolute; top: 10px; right: 10px;">已完成</el-tag>
          </div>
          <div class="project-content">
            <h3 class="project-title">{{ project.projectName }}</h3>
            <p class="project-desc">{{ project.description }}</p>
            <div class="project-progress">
              <el-progress 
                :percentage="progressPercent(project)" 
                :color="progressColor(project)"
                :stroke-width="8"
              />
              <div class="progress-info">
                <span>已筹：¥{{ project.currentAmount?.toLocaleString() }}</span>
                <span>目标：¥{{ project.targetAmount?.toLocaleString() }}</span>
              </div>
            </div>
            <div class="project-meta">
              <span><el-icon><User /></el-icon> {{ project.donorCount }} 人参与</span>
              <span><el-icon><View /></el-icon> {{ project.viewCount }} 次浏览</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-pagination
      v-model:current-page="pageNum"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[6, 12, 24]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="loadProjects"
      @current-change="loadProjects"
      class="pagination"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Search, User, View } from '@element-plus/icons-vue'
import request from '@/utils/request'

const router = useRouter()
const route = useRoute()
const projects = ref([])
const pageNum = ref(1)
const pageSize = ref(6)
const total = ref(0)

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
  category: '',
  status: 1
})

const progressPercent = (project) => {
  if (!project.targetAmount || project.targetAmount === 0) return 0
  return Math.min(Math.round((project.currentAmount / project.targetAmount) * 100), 100)
}

const progressColor = (project) => {
  const percent = progressPercent(project)
  if (percent >= 100) return '#16A34A'
  if (percent >= 50) return '#3B82F6'
  return '#60A5FA'
}

const loadProjects = async () => {
  try {
    const res = await request.get('/project/list', {
      params: {
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        category: searchForm.category,
        status: searchForm.status
      }
    })
    projects.value = res.data.content
    total.value = res.data.totalElements
  } catch (error) {
    console.error(error)
  }
}

const resetSearch = () => {
  searchForm.category = ''
  searchForm.status = 1
  pageNum.value = 1
  loadProjects()
}

const goDetail = (id) => {
  router.push(`/app/project/${id}`)
}

onMounted(() => {
  if (route.query.category) {
    searchForm.category = route.query.category
  }
  loadProjects()
})
</script>

<style scoped lang="scss">
.project-list {
  .search-card {
    margin-bottom: 20px;
  }

  .project-grid {
    margin-bottom: 20px;
  }

  .project-card {
    margin-bottom: 20px;
    cursor: pointer;
    transition: transform 0.3s;

    &:hover {
      transform: translateY(-5px);
    }

    .project-image {
      position: relative;
      height: 180px;
      overflow: hidden;
      border-radius: 8px;
      margin: -20px -20px 20px -20px;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .project-content {
      .project-title {
        margin: 0 0 10px 0;
        font-size: 16px;
        color: var(--text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .project-desc {
        margin: 0 0 16px 0;
        font-size: 14px;
        color: var(--text-secondary);
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        height: 42px;
      }

      .project-progress {
        margin-bottom: 12px;

        .progress-info {
          display: flex;
          justify-content: space-between;
          margin-top: 8px;
          font-size: 12px;
          color: var(--text-secondary);
        }
      }

      .project-meta {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        color: var(--text-secondary);

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }

  .pagination {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
}
</style>
