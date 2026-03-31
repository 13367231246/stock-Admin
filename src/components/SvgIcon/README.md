# SvgIcon 组件

通用的 SVG 图标组件，支持从 `src` 目录动态加载 SVG 文件。

## 使用方法

### 基本用法

```vue
<template>
  <!-- 使用默认路径 @/assets/svg/ -->
  <SvgIcon name="icon-home" />
  
  <!-- 指定自定义路径 -->
  <SvgIcon name="logo" prefix="@/static/svg/" />
</template>

<script setup>
import SvgIcon from '@/components/SvgIcon/index.vue'
</script>
```

### 设置尺寸

```vue
<!-- 使用预设尺寸 -->
<SvgIcon name="icon-home" size="small" />   <!-- 16px -->
<SvgIcon name="icon-home" size="medium" />  <!-- 24px -->
<SvgIcon name="icon-home" size="large" />   <!-- 32px -->

<!-- 使用数值（推荐） -->
<SvgIcon name="icon-home" :size="48" />     <!-- 48px -->
<SvgIcon name="icon-home" :size="32" />     <!-- 32px -->

<!-- 使用字符串形式的数值（支持单位） -->
<SvgIcon name="icon-home" size="48px" />
<SvgIcon name="icon-home" size="2rem" />
<SvgIcon name="icon-home" size="1.5em" />
<SvgIcon name="icon-home" size="100%" />

<!-- 使用自定义宽度和高度 -->
<SvgIcon name="icon-home" width="40" height="40" />
<SvgIcon name="icon-home" width="2rem" height="2rem" />
```

### 设置颜色

```vue
<!-- 方法1: 直接指定颜色（会替换 SVG 中所有元素的 fill 和 stroke） -->
<SvgIcon name="icon-home" color="#409eff" />
<SvgIcon name="icon-home" color="red" />

<!-- 方法2: 使用 currentColor（通过 CSS color 属性控制） -->
<SvgIcon name="icon-home" use-current-color />
<SvgIcon name="icon-home" color="currentColor" />

<!-- 方法3: 通过 CSS 类控制颜色 -->
<SvgIcon name="icon-home" use-current-color class="text-blue-500" />
```

```vue
<style>
.text-blue-500 {
  color: #409eff;
}
</style>
```

### 自定义类名

```vue
<SvgIcon name="icon-home" custom-class="my-icon" />
```

## Props

| 参数 | 说明 | 类型 | 默认值 | 必填 |
|------|------|------|--------|------|
| name | SVG 文件名（不包含 .svg 扩展名） | String | - | 是 |
| prefix | SVG 文件所在目录（支持 @ 别名） | String | '@/assets/svg/' | 否 |
| size | 尺寸：'small' / 'medium' / 'large' / 数值 / 带单位的字符串（如 '48px', '2rem'） | String / Number | 'medium' | 否 |
| color | 颜色（会替换 SVG 中所有元素的 fill 和 stroke）。设置为 'currentColor' 可通过 CSS color 控制 | String | '' | 否 |
| useCurrentColor | 是否使用 currentColor（通过 CSS color 属性控制颜色） | Boolean | false | 否 |
| customClass | 自定义类名 | String | '' | 否 |
| width | 宽度 | String / Number | '' | 否 |
| height | 高度 | String / Number | '' | 否 |

## 文件结构

将 SVG 文件放在 `src/assets/svg/` 目录下（或你指定的其他 `src` 子目录）：

```
src/
  assets/
    svg/
      icon-home.svg
      icon-user.svg
      logo.svg
      ...
```

或者放在其他目录：

```
src/
  static/
    svg/
      icon-home.svg
      ...
```

使用时指定 prefix：

```vue
<SvgIcon name="icon-home" prefix="@/static/svg/" />
```

## 注意事项

1. SVG 文件名不需要包含 `.svg` 扩展名，组件会自动添加
2. 如果 SVG 文件不存在，组件会显示错误提示
3. **颜色控制**：
   - 使用 `color` 属性时，会替换 SVG 中所有元素的 `fill` 和 `stroke` 属性
   - 使用 `use-current-color` 或 `color="currentColor"` 时，可以通过 CSS 的 `color` 属性控制 SVG 颜色
   - 推荐使用 `use-current-color` 配合 CSS 类来控制颜色，这样更灵活
4. 组件使用 Vite 的动态导入功能，支持构建时优化

## 颜色控制示例

```vue
<template>
  <!-- 直接指定颜色 -->
  <SvgIcon name="icon-home" color="#409eff" />
  
  <!-- 使用 currentColor，通过 CSS 控制 -->
  <SvgIcon name="icon-home" use-current-color class="icon-blue" />
  
  <!-- 使用 currentColor，通过内联样式控制 -->
  <SvgIcon name="icon-home" use-current-color style="color: #67c23a" />
</template>

<style scoped>
.icon-blue {
  color: #409eff;
}
</style>
```

