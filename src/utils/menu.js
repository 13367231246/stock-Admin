import { getAntdIcon } from '@/utils/icons.js'

/**
 * 从路由配置生成菜单数据
 */
export function generateMenuFromRoutes(routes) {
  const menuList = []

  routes.forEach((route) => {
    if (route.children && route.children.length > 0) {
      const menuItem = {
        path: route.path,
        title: route.meta?.title || route.name || '未命名',
        icon: route.meta?.icon ? getAntdIcon(route.meta.icon) : null
      }

      const children = route.children
        .filter((child) => child.meta?.title && !child.meta?.hidden)
        .map((child) => {
          let childPath = child.path
          if (!childPath.startsWith('/')) {
            childPath = route.path === '/' ? `/${childPath}` : `${route.path}/${childPath}`
          }
          childPath = childPath.replace(/\/+/g, '/')

          let grandchildren
          if (child.children && child.children.length > 0) {
            const filteredGrandchildren = child.children
              .filter((grandchild) => grandchild.meta?.title && !grandchild.meta?.hidden)
              .map((grandchild) => {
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

            if (filteredGrandchildren.length > 0) {
              grandchildren = filteredGrandchildren
            }
          }

          return {
            path: childPath,
            title: child.meta?.title || child.name || '未命名',
            icon: child.meta?.icon ? getAntdIcon(child.meta.icon) : null,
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

export function flattenMenuList(menuList) {
  const flatList = []

  menuList.forEach((item) => {
    const flatItem = {
      path: item.path,
      title: item.title,
      icon: item.icon,
      children: []
    }

    if (item.children) {
      item.children.forEach((child) => {
        if (child.children && child.children.length > 0) {
          flatItem.children.push({
            path: child.path,
            title: child.title,
            icon: child.icon || getAntdIcon('Grid'),
            children: child.children
          })
        } else {
          flatItem.children.push({
            path: child.path,
            title: child.title,
            icon: child.icon || getAntdIcon('Grid')
          })
        }
      })
    }

    flatList.push(flatItem)
  })

  return flatList
}

export function generateSimpleMenuFromRoutes(routes) {
  const menuList = []

  routes.forEach((route) => {
    if (route.children && route.children.length > 0) {
      const menuItem = {
        path: route.path,
        title: route.meta?.title || route.name || '未命名'
      }

      const children = route.children
        .filter((child) => child.meta?.title && !child.meta?.hidden)
        .map((child) => {
          let childPath = child.path
          if (!childPath.startsWith('/')) {
            childPath = route.path === '/' ? `/${childPath}` : `${route.path}/${childPath}`
          }
          childPath = childPath.replace(/\/+/g, '/')

          return {
            path: childPath,
            title: child.meta?.title || child.name || '未命名',
            children: child.children
              ? child.children
                  .filter((grandchild) => grandchild.meta?.title && !grandchild.meta?.hidden)
                  .map((grandchild) => {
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
              : undefined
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
