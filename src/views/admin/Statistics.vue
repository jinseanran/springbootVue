<template>
  <div class="statistics">
    <el-row :gutter="20" class="overview-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="item in overviewData" :key="item.label">
        <el-card class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: item.color }">
              <el-icon :size="32" color="white">
                <component :is="item.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ item.value }}</div>
              <div class="stat-label">{{ item.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <span>每日捐赠趋势</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <span>分类捐赠统计</span>
          </template>
          <div ref="categoryChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Money, Box, User, DataLine } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import request from '@/utils/request'

const trendChartRef = ref(null)
const categoryChartRef = ref(null)
let trendChart = null
let categoryChart = null

const overviewData = ref([
  { label: '总捐赠金额', value: '¥0', icon: Money, color: '#16A34A' },
  { label: '总捐赠次数', value: '0', icon: DataLine, color: '#3B82F6' },
  { label: '项目总数', value: '0', icon: Box, color: '#F59E0B' },
  { label: '用户总数', value: '0', icon: User, color: '#EC4899' }
])

const loadOverview = async () => {
  try {
    const res = await request.get('/statistics/overview')
    const data = res.data
    overviewData.value[0].value = '¥' + (data.totalDonationAmount || 0).toLocaleString()
    overviewData.value[1].value = (data.totalDonationCount || 0).toLocaleString()
    overviewData.value[2].value = (data.totalProjectCount || 0).toLocaleString()
    overviewData.value[3].value = (data.totalUserCount || 0).toLocaleString()
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

const loadTrendChart = async () => {
  try {
    const res = await request.get('/statistics/trend')
    if (trendChart) {
      const data = res.data
      trendChart.setOption({
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: data.map(item => item.statDate)
        },
        yAxis: {
          type: 'value',
          name: '金额(元)'
        },
        series: [
          {
            name: '捐赠金额',
            type: 'line',
            data: data.map(item => item.totalDonationAmount),
            smooth: true,
            itemStyle: {
              color: '#16A34A'
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(22, 163, 74, 0.3)' },
                { offset: 1, color: 'rgba(22, 163, 74, 0.1)' }
              ])
            }
          }
        ]
      })
    }
  } catch (error) {
    ElMessage.error('加载趋势数据失败')
  }
}

const loadCategoryChart = async () => {
  try {
    const res = await request.get('/statistics/category')
    if (categoryChart) {
      const data = res.data
      categoryChart.setOption({
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            name: '捐赠金额',
            type: 'pie',
            radius: '60%',
            data: data.map(item => ({
              name: item.category,
              value: item.totalAmount
            })),
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      })
    }
  } catch (error) {
    ElMessage.error('加载分类数据失败')
  }
}

const initCharts = async () => {
  await nextTick()
  
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  if (categoryChartRef.value) {
    categoryChart = echarts.init(categoryChartRef.value)
  }
  
  window.addEventListener('resize', () => {
    trendChart?.resize()
    categoryChart?.resize()
  })
}

onMounted(async () => {
  await loadOverview()
  await initCharts()
  await loadTrendChart()
  await loadCategoryChart()
})
</script>

<style scoped lang="scss">
.statistics {
  .overview-row {
    margin-bottom: 20px;
  }
  
  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;
      
      .stat-icon {
        width: 64px;
        height: 64px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .stat-info {
        flex: 1;
        
        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: var(--text-color);
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: 14px;
          color: var(--text-secondary);
        }
      }
    }
  }
  
  .charts-row {
    .chart-container {
      height: 400px;
    }
  }
}
</style>
