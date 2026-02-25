<template>
  <div class="project-detail" v-loading="loading">
    <div v-if="project" class="detail-content">
      <el-page-header @back="goBack" title="返回项目列表" />
      
      <el-card class="main-card" style="margin-top: 20px;">
        <el-row :gutter="30">
          <el-col :xs="24" :md="14">
            <div class="project-image">
              <img :src="getFullImageUrl(project.coverImage || '/default-project.jpg')" :alt="project.projectName" />
            </div>
            <div class="project-info">
              <h2 class="project-title">{{ project.projectName }}</h2>
              <div class="project-tags">
                <el-tag type="primary">{{ project.category }}</el-tag>
                <el-tag v-if="project.status === 1" type="success">进行中</el-tag>
                <el-tag v-else-if="project.status === 2" type="info">已完成</el-tag>
              </div>
              <p class="project-description">{{ project.description }}</p>
              
              <div class="project-details">
                <div class="detail-item">
                  <span class="label">受益人：</span>
                  <span>{{ project.beneficiary }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">项目地点：</span>
                  <span>{{ project.location }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">开始时间：</span>
                  <span>{{ project.startDate }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">结束时间：</span>
                  <span>{{ project.endDate }}</span>
                </div>
              </div>
            </div>
          </el-col>
          
          <el-col :xs="24" :md="10">
            <el-card class="donate-card">
              <template #header>
                <div class="card-header">
                  <span>项目进度</span>
                </div>
              </template>
              
              <div class="progress-section">
                <div class="progress-circle" style="text-align: center;">
                  <el-progress 
                    type="circle" 
                    :percentage="progressPercent" 
                    :color="progressColor"
                    :width="150"
                  />
                </div>
                <div class="amount-info">
                  <div class="amount-item">
                    <span class="label">已筹金额</span>
                    <span class="value">¥{{ project.currentAmount?.toLocaleString() }}</span>
                  </div>
                  <div class="amount-item">
                    <span class="label">目标金额</span>
                    <span class="value">¥{{ project.targetAmount?.toLocaleString() }}</span>
                  </div>
                  <div class="amount-item">
                    <span class="label">捐赠人次</span>
                    <span class="value">{{ project.donorCount }} 人</span>
                  </div>
                </div>
              </div>

              <el-divider />
              
              <div class="donate-section" v-if="project.status === 1">
                <h4>立即捐赠</h4>
                <el-form :model="donateForm" label-width="80px">
                  <el-form-item label="捐赠金额">
                    <el-radio-group v-model="donateForm.amount">
                      <el-radio :value="50">50元</el-radio>
                      <el-radio :value="100">100元</el-radio>
                      <el-radio :value="200">200元</el-radio>
                      <el-radio :value="500">500元</el-radio>
                    </el-radio-group>
                    <el-input-number 
                      v-model="donateForm.amount" 
                      :min="1" 
                      :precision="2"
                      style="margin-top: 10px; width: 100%;"
                    />
                  </el-form-item>
                  <el-form-item label="留言">
                    <el-input 
                      v-model="donateForm.message" 
                      type="textarea" 
                      :rows="3"
                      placeholder="请输入留言（选填）"
                    />
                  </el-form-item>
                  <el-form-item label="匿名">
                    <el-switch v-model="donateForm.isAnonymous" />
                  </el-form-item>
                  <el-form-item>
                    <el-button 
                      type="primary" 
                      style="width: 100%" 
                      size="large"
                      @click="handleDonate"
                      :loading="donating"
                    >
                      立即捐赠
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-card>

            <el-card class="comment-card" style="margin-top: 20px;">
              <template #header>
                <div class="card-header">
                  <span>用户评论 ({{ totalComments }})</span>
                </div>
              </template>

              <div class="add-comment" v-if="project.status === 1">
                <el-input
                  v-model="newComment"
                  type="textarea"
                  :rows="3"
                  placeholder="发表您的评论..."
                  resize="none"
                />
                <el-button
                  type="primary"
                  style="margin-top: 10px; width: 100%"
                  @click="addComment"
                  :loading="addingComment"
                >
                  发表评论
                </el-button>
              </div>

              <div class="comments-list">
                <div v-for="comment in comments" :key="comment.id" class="comment-item">
                  <div class="comment-header">
                    <div class="user-info">
                      <el-avatar :size="40" :src="getFullImageUrl(comment.avatar)">
                        {{ (comment.realName || comment.username || '用')[0] }}
                      </el-avatar>
                      <div class="user-details">
                        <div class="user-name">{{ comment.realName || comment.username || '爱心用户' }}</div>
                        <div class="comment-time">{{ formatCommentDate(comment.commentDate) }}</div>
                      </div>
                    </div>
                    <el-button
                      v-if="isAdmin"
                      type="danger"
                      size="small"
                      link
                      @click="deleteComment(comment.id)"
                    >
                      删除
                    </el-button>
                  </div>
                  <div class="comment-content">{{ comment.content }}</div>
                  <div class="comment-footer">
                    <el-button
                      type="primary"
                      size="small"
                      link
                      @click="likeComment(comment.id)"
                    >
                      <el-icon><Star /></el-icon>
                      {{ comment.likesCount }}
                    </el-button>
                  </div>
                </div>
                <el-empty v-if="comments.length === 0" description="暂无评论" />
              </div>

              <el-pagination
                v-if="totalComments > 0"
                v-model:current-page="commentPageNum"
                v-model:page-size="commentPageSize"
                :total="totalComments"
                layout="prev, pager, next"
                @current-change="loadComments"
                class="comment-pagination"
              />
            </el-card>
          </el-col>
        </el-row>
      </el-card>
    </div>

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

    <el-dialog v-model="paymentMethodVisible" title="选择支付方式" width="500px" :close-on-click-modal="false">
      <div class="payment-methods">
        <div 
          v-for="method in paymentMethods" 
          :key="method.id"
          class="payment-method"
          :class="{ active: selectedPaymentMethod === method.id }"
          @click="selectedPaymentMethod = method.id"
        >
          <div class="method-icon">
            <el-icon :size="32" :color="method.color">
              <component :is="method.icon" />
            </el-icon>
          </div>
          <div class="method-info">
            <div class="method-name">{{ method.name }}</div>
            <div class="method-desc">{{ method.desc }}</div>
          </div>
          <div class="method-check">
            <el-icon v-if="selectedPaymentMethod === method.id" color="#409EFF">
              <CircleCheck />
            </el-icon>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="paymentMethodVisible = false">取消</el-button>
        <el-button type="primary" @click="showQrcode" :disabled="!selectedPaymentMethod">确认支付</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="qrcodeVisible" title="扫码支付" width="400px" :close-on-click-modal="false">
      <div class="qrcode-payment">
        <div class="payment-info">
          <div class="payment-amount">
            <span class="label">支付金额</span>
            <span class="amount">¥{{ donateForm.amount?.toLocaleString() }}</span>
          </div>
          <div class="payment-project">
            <span class="label">捐赠项目</span>
            <span class="project-name">{{ project?.projectName }}</span>
          </div>
        </div>
        <div class="qrcode-image">
          <div v-if="countdown > 0" class="qrcode-placeholder">
            <div class="qrcode-box">
              <el-icon :size="120" color="#909399">
                <PictureFilled />
              </el-icon>
            </div>
            <div class="countdown">正在处理支付... {{ countdown }}秒</div>
          </div>
          <div v-else class="processing">
            <el-icon :size="60" color="#67C23A" class="processing-icon">
              <CircleCheck />
            </el-icon>
            <div class="processing-text">支付成功！</div>
          </div>
        </div>
      </div>
    </el-dialog>

    <el-dialog v-model="successVisible" title="" width="500px" :close-on-click-modal="false" class="success-dialog">
      <div class="success-content">
        <div class="success-icon">
          <div class="success-circle">
            <el-icon :size="80" color="#16A34A">
              <CircleCheck />
            </el-icon>
          </div>
        </div>
        <h2 class="success-title">捐赠成功</h2>
        <div class="success-info">
          <div class="info-item">
            <span class="info-label">捐赠项目</span>
            <span class="info-value">{{ project?.projectName }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">订单号</span>
            <span class="info-value">{{ successDonationNo }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">支付金额</span>
            <span class="info-value amount">¥{{ donateForm.amount?.toLocaleString() }}</span>
          </div>
        </div>
        <div class="success-buttons">
          <el-button type="primary" size="large" @click="goToDonationRecords">
            确定并查看详情
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  CircleCheck, 
  Wallet, 
  Phone, 
  CreditCard, 
  PictureFilled,
  Star
} from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import request from '@/utils/request'
import QRCode from 'qrcode'
import html2canvas from 'html2canvas'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const loading = ref(false)
const donating = ref(false)
const project = ref(null)
const certificateVisible = ref(false)
const donationResponse = ref(null)
const qrcodeRef = ref(null)
const certificateRef = ref(null)

const paymentMethodVisible = ref(false)
const qrcodeVisible = ref(false)
const successVisible = ref(false)
const selectedPaymentMethod = ref('')
const countdown = ref(0)
const successDonationNo = ref('')

const comments = ref([])
const newComment = ref('')
const addingComment = ref(false)
const commentPageNum = ref(1)
const commentPageSize = ref(5)
const totalComments = ref(0)

const isAdmin = computed(() => userStore.userInfo?.role === 1)

const paymentMethods = [
  {
    id: 'wechat',
    name: '微信支付',
    desc: '推荐使用，安全快捷',
    icon: Wallet,
    color: '#07C160'
  },
  {
    id: 'alipay',
    name: '支付宝',
    desc: '支付宝快捷支付',
    icon: Phone,
    color: '#1677FF'
  },
  {
    id: 'bank',
    name: '银行卡',
    desc: '银联在线支付',
    icon: CreditCard,
    color: '#F56C6C'
  }
]

const getFullImageUrl = (url) => {
  if (!url) return ''
  const urlStr = String(url)
  if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
    return urlStr
  }
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8083/api'
  return baseUrl + urlStr
}

const donateForm = reactive({
  amount: 100,
  message: '',
  isAnonymous: false
})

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

const formatCommentDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString('zh-CN')
}

const loadComments = async () => {
  if (!project.value) return
  try {
    const res = await request.get('/comment/list', {
      params: {
        pageNum: commentPageNum.value,
        pageSize: commentPageSize.value,
        projectId: project.value.id
      }
    })
    comments.value = res.data.content
    totalComments.value = res.data.totalElements
  } catch (error) {
    console.error(error)
  }
}

const addComment = async () => {
  if (!newComment.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  try {
    addingComment.value = true
    await request.post('/comment/add', {
      projectId: project.value.id,
      content: newComment.value.trim()
    })
    ElMessage.success('评论成功')
    newComment.value = ''
    commentPageNum.value = 1
    await loadComments()
  } catch (error) {
    console.error(error)
    ElMessage.error('评论失败')
  } finally {
    addingComment.value = false
  }
}

const deleteComment = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await request.delete(`/comment/delete/${id}`)
    ElMessage.success('删除成功')
    await loadComments()
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
      ElMessage.error('删除失败')
    }
  }
}

const likeComment = async (id) => {
  try {
    await request.post(`/comment/like/${id}`)
    await loadComments()
  } catch (error) {
    console.error(error)
  }
}

const progressPercent = computed(() => {
  if (!project.value || !project.value.targetAmount || project.value.targetAmount === 0) return 0
  return Math.min(Math.round((project.value.currentAmount / project.value.targetAmount) * 100), 100)
})

const progressColor = computed(() => {
  if (progressPercent.value >= 100) return '#16A34A'
  if (progressPercent.value >= 50) return '#3B82F6'
  return '#60A5FA'
})

const loadProject = async () => {
  loading.value = true
  try {
    const res = await request.get(`/project/detail/${route.params.id}`)
    project.value = res.data
    await loadComments()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleDonate = async () => {
  if (!donateForm.amount || donateForm.amount <= 0) {
    ElMessage.warning('请输入有效金额')
    return
  }

  try {
    await ElMessageBox.confirm(`确认捐赠 ¥${donateForm.amount} 吗？`, '确认捐赠', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    paymentMethodVisible.value = true
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const showQrcode = () => {
  paymentMethodVisible.value = false
  qrcodeVisible.value = true
  countdown.value = 3
  
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
      nextTick(async () => {
        await submitDonation()
      })
    }
  }, 1000)
}

const submitDonation = async () => {
  try {
    donating.value = true
    const res = await request.post('/project/donate', null, {
      params: {
        projectId: project.value.id,
        amount: donateForm.amount,
        message: donateForm.message,
        isAnonymous: donateForm.isAnonymous ? 1 : 0
      }
    })
    donationResponse.value = res.data
    
    qrcodeVisible.value = false
    successDonationNo.value = res.data?.donationRecord?.donationNo || ''
    successVisible.value = true
    
    await loadProject()
    donateForm.amount = 100
    donateForm.message = ''
    donateForm.isAnonymous = false
  } catch (error) {
    qrcodeVisible.value = false
    console.error(error)
    ElMessage.error('捐赠失败，请重试')
  } finally {
    donating.value = false
  }
}

const goToDonationRecords = () => {
  successVisible.value = false
  router.push('/app/my-donations')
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

const goBack = () => {
  router.push('/app/projects')
}

onMounted(() => {
  loadProject()
})
</script>

<style scoped lang="scss">
.project-detail {
  .detail-content {
    .main-card {
      .project-image {
        width: 100%;
        height: 350px;
        overflow: hidden;
        border-radius: 8px;
        margin-bottom: 24px;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      .project-info {
        .project-title {
          margin: 0 0 16px 0;
          font-size: 24px;
          color: var(--text-color);
        }

        .project-tags {
          margin-bottom: 16px;
          display: flex;
          gap: 8px;
        }

        .project-description {
          margin-bottom: 24px;
          color: var(--text-secondary);
          line-height: 1.8;
        }

        .project-details {
          .detail-item {
            margin-bottom: 12px;
            font-size: 14px;
            
            .label {
              color: var(--text-secondary);
            }
          }
        }
      }
    }

    .donate-card {
      .card-header {
        font-weight: bold;
        color: #1E40AF;
      }

      .progress-section {
        .amount-info {
          margin-top: 20px;
          
          .amount-item {
            display: flex;
            justify-content: space-between;
            margin-bottom: 12px;
            
            .label {
              color: var(--text-secondary);
            }
            
            .value {
              font-size: 18px;
              font-weight: bold;
              color: #1E40AF;
            }
          }
        }
      }

      .donate-section {
        h4 {
          margin-bottom: 16px;
          color: #1E40AF;
        }
      }
    }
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

.payment-methods {
  .payment-method {
    display: flex;
    align-items: center;
    padding: 16px 20px;
    border: 2px solid var(--el-border-color);
    border-radius: 12px;
    margin-bottom: 12px;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
      border-color: var(--el-color-primary-light-5);
      background-color: var(--el-color-primary-light-9);
    }

    &.active {
      border-color: var(--el-color-primary);
      background-color: var(--el-color-primary-light-9);
    }

    .method-icon {
      margin-right: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: 12px;
      background-color: #f5f7fa;
    }

    .method-info {
      flex: 1;

      .method-name {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-color);
        margin-bottom: 4px;
      }

      .method-desc {
        font-size: 13px;
        color: var(--text-secondary);
      }
    }

    .method-check {
      width: 24px;
      height: 24px;
    }
  }
}

.qrcode-payment {
  text-align: center;

  .payment-info {
    margin-bottom: 24px;
    padding: 20px;
    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    border-radius: 12px;

    .payment-amount,
    .payment-project {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      &:last-child {
        margin-bottom: 0;
      }

      .label {
        font-size: 14px;
        color: var(--text-secondary);
      }

      .amount {
        font-size: 28px;
        font-weight: bold;
        color: #DC2626;
      }

      .project-name {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-color);
      }
    }
  }

  .qrcode-image {
    .qrcode-placeholder {
      padding: 20px 0;

      .qrcode-box {
        width: 200px;
        height: 200px;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #f5f7fa;
        border: 2px dashed var(--el-border-color);
        border-radius: 12px;
      }

      .countdown {
        margin-top: 20px;
        font-size: 16px;
        color: var(--text-secondary);
      }
    }

    .processing {
      padding: 30px 0;

      .processing-icon {
        margin-bottom: 16px;
        animation: pulse 1s ease-in-out infinite;
      }

      .processing-text {
        font-size: 18px;
        font-weight: 600;
        color: #67C23A;
      }
    }
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.success-dialog {
  :deep(.el-dialog__header) {
    display: none;
  }

  :deep(.el-dialog__body) {
    padding: 0;
  }
}

.success-content {
  text-align: center;
  padding: 40px 30px;

  .success-icon {
    margin-bottom: 24px;

    .success-circle {
      width: 120px;
      height: 120px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
      border-radius: 50%;
      animation: successPop 0.5s ease-out;
    }
  }

  .success-title {
    font-size: 36px;
    font-weight: bold;
    color: #111827;
    margin: 0 0 32px 0;
    letter-spacing: 4px;
  }

  .success-info {
    margin-bottom: 40px;
    text-align: left;
    padding: 0 40px;

    .info-item {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
      font-size: 20px;

      &:last-child {
        margin-bottom: 0;
      }

      .info-label {
        color: #6B7280;
        min-width: 100px;
      }

      .info-value {
        color: #111827;
        font-weight: 500;
        flex: 1;

        &.amount {
          color: #DC2626;
          font-size: 24px;
          font-weight: bold;
        }
      }
    }
  }

  .success-buttons {
    .el-button {
      width: 240px;
      height: 56px;
      font-size: 20px;
      font-weight: 600;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
    }
  }
}

@keyframes successPop {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

.comment-card {
  .card-header {
    font-weight: bold;
    color: #1E40AF;
  }

  .add-comment {
    margin-bottom: 20px;
  }

  .comments-list {
    .comment-item {
      padding: 16px 0;
      border-bottom: 1px solid var(--el-border-color-lighter);

      &:last-child {
        border-bottom: none;
      }

      .comment-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 12px;

        .user-info {
          display: flex;
          align-items: center;
          gap: 12px;

          .user-details {
            .user-name {
              font-size: 15px;
              font-weight: 600;
              color: var(--text-color);
              margin-bottom: 4px;
            }

            .comment-time {
              font-size: 12px;
              color: var(--text-placeholder);
            }
          }
        }
      }

      .comment-content {
        font-size: 14px;
        color: var(--text-color);
        line-height: 1.6;
        margin-bottom: 12px;
      }

      .comment-footer {
        display: flex;
        justify-content: flex-end;
      }
    }
  }

  .comment-pagination {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
}
</style>
