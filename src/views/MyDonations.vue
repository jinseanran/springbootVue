<template>
  <div class="my-donations">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的捐赠记录</span>
        </div>
      </template>
      
      <el-table :data="records" v-loading="loading" stripe>
        <el-table-column prop="donationNo" label="捐赠编号" width="180" />
        <el-table-column prop="projectName" label="项目名称" width="200" />
        <el-table-column prop="amount" label="捐赠金额" width="120">
          <template #default="{ row }">
            <span style="color: #16A34A; font-weight: bold;">¥{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="留言" show-overflow-tooltip />
        <el-table-column prop="isAnonymous" label="是否匿名" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isAnonymous ? 'info' : 'success'">
              {{ row.isAnonymous ? '匿名' : '公开' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 1" type="success">成功</el-tag>
            <el-tag v-else type="danger">失败</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="donationDate" label="捐赠时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="showCertificate(row)">
              生成证书
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadRecords"
        @current-change="loadRecords"
        style="margin-top: 20px; justify-content: center;"
      />
    </el-card>

    <el-dialog v-model="certificateVisible" title="捐赠证书" width="700px" class="certificate-dialog">
      <div class="certificate-wrapper" v-if="donationResponse">
        <div class="certificate" ref="certificateRef">
          <div class="certificate-header">
            <h1 class="certificate-title">捐赠证书</h1>
            <div class="certificate-subtitle">感谢您的爱心捐赠</div>
          </div>
          
          <div class="certificate-content">
            <div class="certificate-line">
              <span class="certificate-label">捐赠人姓名：</span>
              <span class="certificate-value">{{ donationResponse.user?.realName || '爱心人士' }}</span>
            </div>
            
            <div class="certificate-line">
              <span class="certificate-label">项目名称：</span>
              <span class="certificate-value">{{ donationResponse.project?.projectName }}</span>
            </div>
            
            <div class="certificate-line">
              <span class="certificate-label">捐赠金额：</span>
              <span class="certificate-value amount">¥{{ donationResponse.donationRecord?.amount?.toLocaleString() }}</span>
            </div>
            
            <div class="certificate-line">
              <span class="certificate-label">捐赠时间：</span>
              <span class="certificate-value">{{ formatDate(donationResponse.donationRecord?.donationDate) }}</span>
            </div>
            
            <div class="certificate-line">
              <span class="certificate-label">捐赠编号：</span>
              <span class="certificate-value no">{{ donationResponse.donationRecord?.donationNo }}</span>
            </div>
          </div>
          
          <div class="certificate-footer">
            <div class="certificate-org">爱心公益基金会</div>
            <div class="certificate-seal">
              <div class="seal-circle">
                <div class="seal-inner">公益</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="qrcode-section">
          <p class="qrcode-label">扫码验证证书</p>
          <div ref="qrcodeRef"></div>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="downloadCertificate">下载证书</el-button>
        <el-button @click="certificateVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import QRCode from 'qrcode'
import html2canvas from 'html2canvas'

const loading = ref(false)
const records = ref([])
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const certificateVisible = ref(false)
const donationResponse = ref(null)
const qrcodeRef = ref(null)
const certificateRef = ref(null)

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const loadRecords = async () => {
  loading.value = true
  try {
    const res = await request.get('/record/list', {
      params: {
        pageNum: pageNum.value,
        pageSize: pageSize.value
      }
    })
    records.value = res.data.content
    total.value = res.data.totalElements
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const showCertificate = async (record) => {
  try {
    console.log('请求生成证书，recordId:', record.id)
    const res = await request.get('/certificate/generate', {
      params: {
        recordId: record.id
      }
    })
    console.log('接口返回数据:', res)
    donationResponse.value = res.data
    certificateVisible.value = true
    await nextTick()
    if (qrcodeRef.value && donationResponse.value?.donationRecord?.donationNo) {
      qrcodeRef.value.innerHTML = ''
      const canvas = document.createElement('canvas')
      await QRCode.toCanvas(canvas, donationResponse.value.donationRecord.donationNo, { width: 200 })
      qrcodeRef.value.appendChild(canvas)
    }
  } catch (error) {
    console.error('生成证书失败:', error)
    ElMessage.error('生成证书失败: ' + (error.message || '未知错误'))
  }
}

const downloadCertificate = async () => {
  if (!certificateRef.value) {
    ElMessage.error('证书元素不存在')
    return
  }
  
  try {
    ElMessage.info('正在生成图片，请稍候...')
    
    const canvas = await html2canvas(certificateRef.value, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false
    })
    
    const link = document.createElement('a')
    link.download = `捐赠证书-${donationResponse.value?.donationRecord?.donationNo || 'certificate'}.png`
    link.href = canvas.toDataURL('image/png')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    ElMessage.success('证书下载成功！')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载证书失败，请重试')
  }
}

onMounted(() => {
  loadRecords()
})
</script>

<style scoped lang="scss">
.my-donations {
  .card-header {
    font-weight: bold;
    font-size: 16px;
    color: #1E40AF;
  }
}

.certificate-dialog {
  :deep(.el-dialog__body) {
    padding: 20px;
  }
}

.certificate-wrapper {
  text-align: center;
}

.certificate {
  background: linear-gradient(135deg, #FFF8E7 0%, #FFF 100%);
  border: 8px solid #DC2626;
  padding: 40px;
  position: relative;
  box-shadow: 0 10px 40px rgba(0,0,0,0.15);
  
  &::before {
    content: '';
    position: absolute;
    top: 10px;
    left: 10px;
    right: 10px;
    bottom: 10px;
    border: 3px solid #D97706;
    pointer-events: none;
  }
}

.certificate-header {
  text-align: center;
  margin-bottom: 40px;
}

.certificate-title {
  font-size: 48px;
  color: #DC2626;
  margin: 0 0 10px 0;
  font-weight: bold;
  letter-spacing: 8px;
}

.certificate-subtitle {
  font-size: 18px;
  color: #D97706;
}

.certificate-content {
  margin: 40px 0;
}

.certificate-line {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  font-size: 20px;
}

.certificate-label {
  color: #374151;
  font-weight: 500;
  min-width: 120px;
  text-align: right;
  margin-right: 20px;
}

.certificate-value {
  color: #111827;
  font-weight: bold;
  border-bottom: 2px solid #6B7280;
  flex: 1;
  text-align: left;
  padding-bottom: 4px;
  
  &.amount {
    color: #DC2626;
    font-size: 24px;
  }
  
  &.no {
    font-family: monospace;
  }
}

.certificate-footer {
  margin-top: 50px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.certificate-org {
  font-size: 28px;
  color: #DC2626;
  font-weight: bold;
  letter-spacing: 4px;
  flex: 1;
  text-align: left;
  border-top: 2px solid #D97706;
  padding-top: 10px;
}

.certificate-seal {
  flex-shrink: 0;
}

.seal-circle {
  width: 100px;
  height: 100px;
  border: 4px solid #DC2626;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(220, 38, 38, 0.1);
}

.seal-inner {
  font-size: 24px;
  color: #DC2626;
  font-weight: bold;
}

.qrcode-section {
  margin-top: 30px;
  
  .qrcode-label {
    margin-bottom: 15px;
    color: #6B7280;
    font-size: 14px;
  }
}
</style>
