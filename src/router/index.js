import { createRouter, createWebHistory } from 'vue-router'
import { isLoggedIn } from '@/utils/auth.js'

/**
 * 公共路由 - 不需要登录即可访问
 */
export const publicRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录',
      hidden: true,
      public: true
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/index.vue'),
    meta: {
      title: '注册',
      hidden: true,
      public: true
    }
  }
]

/**
 * 基础路由 - 仅保留 Dashboard
 */
export const baseRoutes = [
  {
    path: '/',
    component: () => import('@/layouts/default/index.vue'),
    redirect: '/dashboard',
    meta: {
      title: '首页',
      icon: 'House'
    },
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          title: '看板',
          icon: 'Monitor',
          keepAlive: true
        }
      }
    ]
  },
  {
    path: '/system',
    name: 'System',
    component: () => import('@/layouts/default/index.vue'),
    redirect: '/system/profile',
    meta: {
      title: '系统设置',
      icon: 'Setting'
    },
    children: [
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/system/profile/index.vue'),
        meta: {
          title: '个人中心',
          keepAlive: false
        }
      }
    ]
  }
]

/**
 * 404 路由 - 必须放在最后
 */
export const notFoundRoute = {
  path: '/:pathMatch(.*)*',
  name: 'NotFound',
  component: () => import('@/views/error/404.vue'),
  meta: {
    title: '页面不存在',
    hidden: true
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [...publicRoutes, ...baseRoutes, notFoundRoute]
})

const appTitle = import.meta.env.VITE_APP_TITLE || '智能选股系统'

router.beforeEach((to, _from, next) => {
  const pageTitle = to.meta?.title ? `${to.meta.title} - ${appTitle}` : appTitle
  document.title = pageTitle

  const isPublicRoute = to.meta?.public || publicRoutes.some((route) => route.path === to.path)

  if (!isLoggedIn() && !isPublicRoute) {
    next({
      path: '/login',
      query: to.fullPath && to.fullPath !== '/' ? { redirect: to.fullPath } : undefined
    })
    return
  }

  if (isLoggedIn() && to.path === '/login') {
    next({ path: '/dashboard' })
    return
  }

  next()
})

export default router
