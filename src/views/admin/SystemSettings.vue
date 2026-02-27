<template>
  <div class="system-settings">
    <el-card>
      <template #header>
        <span>系统设置</span>
      </template>
      
      <el-alert
        title="提示"
        type="info"
        :closable="false"
        style="margin-bottom: 20px;"
      >
        <template #default>
          当前首页使用静态背景图片，如需修改请替换前端public文件夹中的background.png文件
        </template>
      </el-alert>
      
      <div class="setting-section">
        <h3>系统信息</h3>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="系统名称">公益捐赠管理系统</el-descriptions-item>
          <el-descriptions-item label="版本号">1.0.0</el-descriptions-item>
          <el-descriptions-item label="后端地址">http://localhost:8083/api</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>
  </div>
</template>

<script setup>
</script>

<style scoped lang="scss">
.system-settings {
  .setting-section {
    h3 {
      margin-bottom: 20px;
      color: #1E40AF;
      font-weight: bold;
    }
  }
}
</style>
