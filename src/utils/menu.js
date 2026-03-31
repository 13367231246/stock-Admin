import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { markRaw } from 'vue'

/**
 * 从路由配置生成菜单数据
 * @param {Array} routes - 路由配置数组
 * @returns {Array} 菜单数据
 */
export function generateMenuFromRoutes(routes) {
  const menuList = []

  routes.forEach(route => {
    if (route.children && route.children.length > 0) {
      // 父级路由（有子路由）
      const menuItem = {
        path: route.path,
        title: route.meta?.title || route.name || '未命名',
        icon: route.meta?.icon ? getIconComponent(route.meta.icon) : null
      }

      // 处理子路由
      const children = route.children
        .filter(child => child.meta?.title && !child.meta?.hidden) // 只显示有 title 且未隐藏的路由
        .map(child => {
          // 规范化路径拼接，确保路径以 / 开头且没有多余斜杠
          let childPath = child.path
          if (!childPath.startsWith('/')) {
            childPath = route.path === '/' ? `/${childPath}` : `${route.path}/${childPath}`
          }
          childPath = childPath.replace(/\/+/g, '/')

          // 处理三级路由（孙子路由）
          let grandchildren = undefined
          if (child.children && child.children.length > 0) {
            const filteredGrandchildren = child.children
              .filter(grandchild => grandchild.meta?.title && !grandchild.meta?.hidden)
              .map(grandchild => {
                // 规范化孙子路由路径拼接
                let grandchildPath = grandchild.path
                if (!grandchildPath.startsWith('/')) {
                  grandchildPath = childPath === '/' ? `/${grandchildPath}` : `${childPath}/${grandchildPath}`
                }
                grandchildPath = grandchildPath.replace(/\/+/g, '/')

                return {
                  path: grandchildPath,
                  title: grandchild.meta?.title || grandchild.name || '未命名'
                }
              })
            
            // 只有当过滤后有结果时才设置 children
            if (filteredGrandchildren.length > 0) {
              grandchildren = filteredGrandchildren
            }
          }

          return {
            path: childPath,
            title: child.meta?.title || child.name || '未命名',
            icon: child.meta?.icon ? getIconComponent(child.meta.icon) : null,
            children: grandchildren
          }
        })

      if (children.length > 0) {
        menuItem.children = children
        menuList.push(menuItem)
      }
    }
  })

  return menuList
}

/**
 * 扁平化菜单列表（用于 top 布局）
 * @param {Array} menuList - 菜单列表
 * @returns {Array} 扁平化的菜单列表
 */
export function flattenMenuList(menuList) {
  const flatList = []

  menuList.forEach(item => {
    const flatItem = {
      path: item.path,
      title: item.title,
      icon: item.icon,
      children: []
    }

    if (item.children) {
      item.children.forEach(child => {
        if (child.children && child.children.length > 0) {
          // 有孙子菜单
          flatItem.children.push({
            path: child.path,
            title: child.title,
            icon: child.icon || getIconComponent('Grid'),
            children: child.children
          })
        } else {
          // 普通子菜单
          flatItem.children.push({
            path: child.path,
            title: child.title,
            icon: child.icon || getIconComponent('Grid')
          })
        }
      })
    }

    flatList.push(flatItem)
  })

  return flatList
}

/**
 * 生成简化的菜单列表（用于面包屑导航，不需要图标）
 * @param {Array} routes - 路由配置数组
 * @returns {Array} 简化的菜单列表
 */
export function generateSimpleMenuFromRoutes(routes) {
  const menuList = []

  routes.forEach(route => {
    if (route.children && route.children.length > 0) {
      const menuItem = {
        path: route.path,
        title: route.meta?.title || route.name || '未命名'
      }

      const children = route.children
        .filter(child => child.meta?.title && !child.meta?.hidden)
        .map(child => {
          // 规范化路径拼接，确保路径以 / 开头且没有多余斜杠
          let childPath = child.path
          if (!childPath.startsWith('/')) {
            childPath = route.path === '/' ? `/${childPath}` : `${route.path}/${childPath}`
          }
          childPath = childPath.replace(/\/+/g, '/')

          return {
            path: childPath,
            title: child.meta?.title || child.name || '未命名',
            children: child.children ? child.children
              .filter(grandchild => grandchild.meta?.title && !grandchild.meta?.hidden)
              .map(grandchild => {
                // 规范化孙子路由路径拼接
                let grandchildPath = grandchild.path
                if (!grandchildPath.startsWith('/')) {
                  grandchildPath = childPath === '/' ? `/${grandchildPath}` : `${childPath}/${grandchildPath}`
                }
                grandchildPath = grandchildPath.replace(/\/+/g, '/')

                return {
                  path: grandchildPath,
                  title: grandchild.meta?.title || grandchild.name || '未命名'
                }
              }) : undefined
          }
        })

      if (children.length > 0) {
        menuItem.children = children
        menuList.push(menuItem)
      }
    }
  })

  return menuList
}

/**
 * 获取图标组件
 * @param {string} iconName - 图标名称
 * @returns {Component|null} Element Plus 图标组件
 */
function getIconComponent(iconName) {
  if (!iconName) return null
  return markRaw(ElementPlusIconsVue[iconName] || null)
}
