import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue')
  },
  {
    path: '/app',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/app/projects',
    children: [
      {
        path: 'projects',
        name: 'Projects',
        component: () => import('@/views/ProjectList.vue')
      },
      {
        path: 'project/:id',
        name: 'ProjectDetail',
        component: () => import('@/views/ProjectDetail.vue')
      },
      {
        path: 'my-donations',
        name: 'MyDonations',
        component: () => import('@/views/MyDonations.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile.vue')
      },
      {
        path: 'admin/projects',
        name: 'AdminProjects',
        component: () => import('@/views/admin/ProjectManage.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'admin/statistics',
        name: 'AdminStatistics',
        component: () => import('@/views/admin/Statistics.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'admin/users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/UserManage.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'admin/settings',
        name: 'AdminSettings',
        component: () => import('@/views/admin/SystemSettings.vue'),
        meta: { requiresAdmin: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const publicPaths = ['/', '/login', '/register']
  
  if (to.path.startsWith('/app') && !userStore.token) {
    next('/login')
  } else if (to.meta.requiresAdmin && userStore.userInfo?.role !== 1) {
    next('/')
  } else {
    next()
  }
})

export default router
