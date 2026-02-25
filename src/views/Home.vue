<template>
  <div class="home-container">
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <span class="logo-icon">💎</span>
          <span class="logo-text">公益捐赠平台</span>
        </div>
        <nav class="nav">
          <router-link to="/" class="nav-link active">首页</router-link>
          <router-link to="/app/projects" class="nav-link">捐赠项目</router-link>
          <router-link v-if="!userStore.token" to="/login" class="nav-link">账号登陆</router-link>
          <template v-else>
            <router-link to="/app/profile" class="nav-link">个人中心</router-link>
          </template>
        </nav>
      </div>
    </header>

    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">让爱传递</h1>
        <p class="hero-subtitle">每一份捐赠都能点亮希望</p>
      </div>
    </section>

    <section class="categories">
      <div class="categories-container">
        <div class="category-card" @click="goToProjects('教育助学')">
          <div class="category-image" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <span class="category-emoji">📚</span>
          </div>
          <div class="category-name">教育助学</div>
        </div>
        <div class="category-card" @click="goToProjects('医疗救助')">
          <div class="category-image" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <span class="category-emoji">🏥</span>
          </div>
          <div class="category-name">医疗救助</div>
        </div>
        <div class="category-card" @click="goToProjects('扶贫济困')">
          <div class="category-image" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <span class="category-emoji">🤝</span>
          </div>
          <div class="category-name">扶贫济困</div>
        </div>
        <div class="category-card" @click="goToProjects('环保公益')">
          <div class="category-image" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
            <span class="category-emoji">🌍</span>
          </div>
          <div class="category-name">环保公益</div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="footer-content">
        <div class="footer-contact">
          <span class="contact-item">联系电话：021-12345678</span>
          <span class="contact-item">邮箱：donate@charity.com</span>
        </div>
        <div class="footer-watermark">豆包AI生成</div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const router = useRouter()

const goToProjects = (category) => {
  router.push({
    path: '/app/projects',
    query: { category }
  })
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: bold;
  color: #f59e0b;
}

.logo-icon {
  font-size: 32px;
}

.nav {
  display: flex;
  gap: 40px;
}

.nav-link {
  text-decoration: none;
  color: #374151;
  font-size: 18px;
  font-weight: 500;
  transition: color 0.3s;
  padding: 8px 0;
}

.nav-link:hover,
.nav-link.active {
  color: #f59e0b;
}

.hero {
  background-image: url('/background.png');
  background-size: cover;
  background-position: center;
  background-color: #6b7280;
  padding: 150px 20px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.5) 100%);
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-title {
  font-size: 64px;
  font-weight: bold;
  color: white;
  margin: 0 0 20px 0;
  text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.5);
}

.hero-subtitle {
  font-size: 36px;
  color: white;
  margin: 0;
  text-shadow: 1px 1px 4px rgba(0, 0, 0, 0.5);
}

.categories {
  max-width: 1200px;
  margin: -40px auto 60px;
  padding: 0 20px;
  position: relative;
  z-index: 10;
  flex: 1;
}

.categories-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.category-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 3px solid transparent;
  cursor: pointer;
}

.category-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.category-card:first-child {
  border-color: #f59e0b;
}

.category-image {
  width: 100%;
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-emoji {
  font-size: 80px;
}

.category-name {
  padding: 20px;
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  text-align: center;
}

.footer {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  padding: 20px;
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-contact {
  display: flex;
  gap: 60px;
}

.contact-item {
  font-size: 18px;
  color: #1f2937;
}

.footer-watermark {
  font-size: 18px;
  color: #6b7280;
  font-weight: 500;
}

@media (max-width: 1024px) {
  .categories-container {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}

@media (max-width: 640px) {
  .nav {
    gap: 20px !important;
  }
  
  .nav-link {
    font-size: 14px !important;
  }
  
  .hero-title {
    font-size: 36px !important;
  }
  
  .hero-subtitle {
    font-size: 24px !important;
  }
  
  .categories-container {
    grid-template-columns: repeat(2, 1fr) !important;
  }
  
  .footer-content {
    flex-direction: column !important;
    gap: 20px !important;
  }
}
</style>
