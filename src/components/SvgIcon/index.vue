<template>
  <div
    v-if="svgContent"
    class="svg-icon"
    :class="[typeof size === 'string' && ['small', 'medium', 'large'].includes(size) ? `svg-icon--${size}` : '', customClass, { 'svg-icon--use-current-color': useCurrentColor || color === 'currentColor' }]"
    :style="iconStyle"
    v-html="svgContent"
  ></div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  // SVG 文件名（不包含 .svg 扩展名）
  name: {
    type: String,
    required: true
  },
  // SVG 文件所在目录，默认为 '@/assets/svg/'
  // 支持相对路径如 '@/assets/svg/' 或 '@/static/svg/'
  prefix: {
    type: String,
    default: '@/assets/svg/'
  },
  // 尺寸：small, medium, large 或自定义数值
  size: {
    type: [String, Number],
    default: 'medium'
  },
  // 颜色（会替换 SVG 中的 fill 和 stroke）
  // 如果设置为 'currentColor'，则使用 CSS 的 color 属性控制颜色
  color: {
    type: String,
    default: ''
  },
  // 是否使用 currentColor（通过 CSS color 属性控制）
  useCurrentColor: {
    type: Boolean,
    default: false
  },
  // 自定义类名
  customClass: {
    type: String,
    default: ''
  },
  // 宽度
  width: {
    type: [String, Number],
    default: ''
  },
  // 高度
  height: {
    type: [String, Number],
    default: ''
  }
})

const svgContent = ref('')
const iconStyle = ref({})

// 加载 SVG 文件
const loadSvg = async () => {
  try {
    // 构建导入路径
    let importPath = props.prefix
    if (!importPath.endsWith('/')) {
      importPath += '/'
    }
    importPath += `${props.name}.svg`

    // 确保路径以 @/ 开头
    if (!importPath.startsWith('@/')) {
      importPath = `@/${importPath}`
    }

    // 添加 ?raw 查询参数以获取原始 SVG 内容
    const rawPath = `${importPath}?raw`

    // 使用动态导入加载 SVG 文件
    let svg = ''
    try {
      const module = await import(/* @vite-ignore */ rawPath)
      svg = module.default
    } catch (importError) {
      // 如果动态导入失败，尝试使用 import.meta.glob 的结果
      const svgModules = {
        ...import.meta.glob('@/assets/svg/**/*.svg', { query: '?raw', import: 'default', eager: false }),
        ...import.meta.glob('@/static/svg/**/*.svg', { query: '?raw', import: 'default', eager: false })
      }

      // 尝试精确匹配
      if (svgModules[importPath]) {
        svg = await svgModules[importPath]()
      } else {
        // 尝试模糊匹配（查找包含文件名的路径）
        const possiblePaths = Object.keys(svgModules)
        const matchedPath = possiblePaths.find((path) => {
          const fileName = path.split('/').pop()
          return fileName === `${props.name}.svg` || path.endsWith(`/${props.name}.svg`)
        })

        if (matchedPath && svgModules[matchedPath]) {
          svg = await svgModules[matchedPath]()
        } else {
          console.error('SVG 文件未找到')
          console.error('尝试的路径:', importPath)
          console.error('可用的 SVG 文件:', possiblePaths)
          throw new Error(`SVG 文件未找到: ${importPath}`)
        }
      }
    }

    // 处理颜色
    if (props.useCurrentColor || props.color === 'currentColor') {
      // 使用 currentColor，替换所有 fill 和 stroke 为 currentColor
      svg = svg.replace(/fill="[^"]*"/gi, 'fill="currentColor"')
      svg = svg.replace(/stroke="[^"]*"/gi, 'stroke="currentColor"')
      svg = svg.replace(/fill='[^']*'/gi, "fill='currentColor'")
      svg = svg.replace(/stroke='[^']*'/gi, "stroke='currentColor'")
      // 确保根 SVG 元素也有 currentColor
      if (!svg.match(/<svg[^>]*fill=/i)) {
        svg = svg.replace(/<svg([^>]*)>/, '<svg$1 fill="currentColor">')
      }
    } else if (props.color) {
      // 使用指定颜色，替换所有 fill 和 stroke
      // 先替换所有现有的 fill 和 stroke 属性
      svg = svg.replace(/fill="[^"]*"/gi, `fill="${props.color}"`)
      svg = svg.replace(/stroke="[^"]*"/gi, `stroke="${props.color}"`)
      svg = svg.replace(/fill='[^']*'/gi, `fill='${props.color}'`)
      svg = svg.replace(/stroke='[^']*'/gi, `stroke='${props.color}'`)

      // 为没有 fill 和 stroke 的元素添加颜色
      // 处理根 SVG 元素
      if (!svg.match(/<svg[^>]*fill=/i)) {
        svg = svg.replace(/<svg([^>]*)>/, `<svg$1 fill="${props.color}">`)
      }

      // 为常见的 SVG 元素添加颜色（如果它们没有 fill 或 stroke）
      const elementsToColor = ['path', 'circle', 'rect', 'ellipse', 'polygon', 'polyline', 'line', 'text']
      elementsToColor.forEach((tag) => {
        // 匹配没有 fill 属性的元素
        const regex = new RegExp(`<${tag}([^>]*?)(?=\\s|>)`, 'gi')
        svg = svg.replace(regex, (match) => {
          // 如果元素已经有 fill 或 stroke，不处理
          if (match.includes('fill=') || match.includes('stroke=')) {
            return match
          }
          // 添加 fill 和 stroke
          return `${match} fill="${props.color}" stroke="${props.color}"`
        })
      })
    }

    svgContent.value = svg
  } catch (error) {
    console.error('加载 SVG 失败:', error)
    svgContent.value = ''
  }
}

// 计算样式
const calculateStyle = () => {
  const style = {}

  // 处理尺寸
  if (typeof props.size === 'number') {
    // 数值类型，直接使用像素值
    style.width = `${props.size}px`
    style.height = `${props.size}px`
  } else if (typeof props.size === 'string') {
    // 字符串类型
    const sizeMap = {
      small: '16px',
      medium: '24px',
      large: '32px'
    }
    if (sizeMap[props.size]) {
      // 预设尺寸
      style.width = sizeMap[props.size]
      style.height = sizeMap[props.size]
    } else if (/^\d+(\.\d+)?(px|rem|em|%)?$/.test(props.size)) {
      // 支持字符串形式的数值，如 "48", "48px", "2rem", "1.5em", "100%"
      const sizeValue = props.size.trim()
      style.width = sizeValue
      style.height = sizeValue
    }
  }

  // 处理自定义宽度和高度
  if (props.width) {
    style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
  }
  if (props.height) {
    style.height = typeof props.height === 'number' ? `${props.height}px` : props.height
  }

  // 如果使用 currentColor，通过 CSS color 属性控制
  if (props.useCurrentColor || props.color === 'currentColor') {
    // 如果同时指定了 color 属性且不是 currentColor，使用该颜色
    if (props.color && props.color !== 'currentColor') {
      style.color = props.color
    }
  } else if (props.color) {
    // 直接使用指定的颜色
    style.color = props.color
  }

  iconStyle.value = style
}

// 监听属性变化
watch(
  () => [props.name, props.prefix, props.color, props.useCurrentColor],
  () => {
    loadSvg()
  },
  { immediate: true }
)

watch(
  () => [props.size, props.width, props.height, props.color, props.useCurrentColor],
  () => {
    calculateStyle()
  },
  { immediate: false }
)

onMounted(() => {
  loadSvg()
  calculateStyle()
})
</script>

<style lang="scss" scoped>
.svg-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: middle;
  flex-shrink: 0; // 防止图标被压缩
  // 确保图标大小不受字体大小影响
  font-size: 0; // 防止字体大小影响图标

  :deep(svg) {
    width: 100%;
    height: 100%;
    display: block;
    // 确保 SVG 内部尺寸固定
    flex-shrink: 0;
  }

  // 只在需要时才使用 currentColor
  &--use-current-color {
    :deep(svg) {
      color: inherit;

      * {
        fill: currentColor;
        stroke: currentColor;
      }
    }
  }

  &--small {
    width: 16px;
    height: 16px;
  }

  &--medium {
    width: 24px;
    height: 24px;
  }

  &--large {
    width: 32px;
    height: 32px;
  }

  &--error {
    color: #f56c6c;
    font-size: 12px;
    padding: 4px;
  }
}
</style>
