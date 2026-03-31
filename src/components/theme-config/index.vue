<template>
  <el-drawer v-model="visible" :size="360" direction="rtl" :with-header="true" :show-close="false" @close="handleClose">
    <template #header="{ titleId, titleClass }">
      <div class="drawer-header">
        <span :id="titleId" :class="titleClass" class="drawer-title">主题配置</span>
        <el-icon class="close-icon" @click="handleClose"><Close /></el-icon>
      </div>
    </template>

    <div class="theme-config-content">
      <!-- 布局选择 -->
      <div class="config-section">
        <div class="config-label">布局</div>
        <div class="layout-options">
          <div v-for="(layoutOption, index) in layoutOptions" :key="index" class="layout-option" :class="{ active: themeStore.layout === layoutOption.value }" @click="handleLayoutChange(layoutOption.value)">
            <div class="layout-preview" :class="layoutOption.previewClass">
              <div class="preview-sidebar"></div>
              <div class="preview-content">
                <div class="content-block"></div>
                <div class="content-block"></div>
                <div class="content-block"></div>
                <div class="content-block"></div>
              </div>
            </div>
            <div v-if="themeStore.layout === layoutOption.value" class="check-icon">
              <el-icon><Check /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- 暗黑模式 -->
      <div class="config-section">
        <div class="config-label">暗黑模式</div>
        <div class="config-value">
          <el-switch v-model="themeStore.isDark" />
        </div>
      </div>

      <!-- 配色 -->
      <div class="config-section">
        <div class="config-label">配色</div>
        <div class="config-value">
          <el-color-picker v-model="themeStore.primaryColor" @change="handleColorChange" />
        </div>
      </div>

      <!-- 快捷配色 -->
      <div class="config-section">
        <div class="config-label">快捷配色</div>
        <div class="quick-color-options">
          <div v-for="(color, index) in themeStore.quickColors" :key="index" class="color-option" :style="{ backgroundColor: color }" :class="{ active: themeStore.primaryColor === color }" @click="handleColorChange(color)">
            <el-icon v-if="themeStore.primaryColor === color" class="check-icon"><Check /></el-icon>
          </div>
        </div>
      </div>

      <!-- 主菜单栏背景色 -->
      <div class="config-section">
        <div class="config-label">主菜单栏背景色</div>
        <div class="sidebar-bg-color-options">
          <div
            v-for="(option, index) in themeStore.sidebarBgColorOptions"
            :key="index"
            class="sidebar-bg-color-option"
            :style="{ backgroundColor: option.value }"
            :class="{ active: themeStore.sidebarBgColor === option.value }"
            @click="handleSidebarBgColorChange(option.value)"
            :title="option.name"
          >
            <el-icon v-if="themeStore.sidebarBgColor === option.value" class="check-icon"><Check /></el-icon>
            <span class="color-name">{{ option.name }}</span>
          </div>
        </div>
      </div>

      <!-- 菜单宽度 -->
      <div class="config-section">
        <div class="config-label">菜单宽度</div>
        <div class="config-value" style="width: 120px">
          <el-select v-model="menuWidthInput" @change="handleMenuWidthChange" style="width: 100%">
            <el-option v-for="width in menuWidthOptions" :key="width.value" :label="width.label" :value="width.value" />
          </el-select>
        </div>
      </div>

      <!-- 字体大小 -->
      <div class="config-section">
        <div class="config-label">字体大小</div>
        <div class="config-value">
          <el-input-number v-model="fontSizeInput" :min="12" :max="20" :step="0.5" @change="handleFontSizeChange" style="width: 100%" />
        </div>
      </div>

      <!-- 标签 -->
      <div class="config-section">
        <div class="config-label">标签</div>
        <div class="config-value">
          <el-switch v-model="themeStore.showTags" />
        </div>
      </div>

      <!-- 标签拖拽 -->
      <div class="config-section">
        <div class="config-label">标签拖拽</div>
        <div class="config-value">
          <el-switch v-model="themeStore.tagDraggable" />
        </div>
      </div>

      <!-- 页脚 -->
      <div class="config-section">
        <div class="config-label">页脚</div>
        <div class="config-value">
          <el-switch v-model="themeStore.showFooter" />
        </div>
      </div>

      <!-- 头部固定 -->
      <div class="config-section">
        <div class="config-label">头部固定</div>
        <div class="config-value">
          <el-switch v-model="themeStore.fixedHeader" />
        </div>
      </div>

      <!-- 页面切换动画 -->
      <div class="config-section">
        <div class="config-label">页面切换动画</div>
        <div class="config-value" style="width: 200px">
          <el-select v-model="pageTransitionInput" @change="handlePageTransitionChange" style="width: 100%">
            <el-option label="无动画" value="" />
            <el-option label="fade-in-linear" value="fade-in-linear" />
            <el-option label="fade-in" value="fade-in" />
            <el-option label="zoom-in-center" value="zoom-in-center" />
            <el-option label="zoom-in-top" value="zoom-in-top" />
            <el-option label="zoom-in-bottom" value="zoom-in-bottom" />
          </el-select>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Close, Check } from '@element-plus/icons-vue'
import { useThemeStore } from '@/stores/modules/theme-store'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const themeStore = useThemeStore()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const menuWidthInput = ref(themeStore.menuWidth)
const fontSizeInput = ref(themeStore.baseFontSize)
const pageTransitionInput = ref(themeStore.pageTransition)

// 菜单宽度选项
const menuWidthOptions = [
  { label: '200px', value: 200 },
  { label: '216px', value: 216 },
  { label: '240px', value: 240 },
  { label: '266px', value: 266 },
  { label: '280px', value: 280 },
  { label: '300px', value: 300 }
]

// 布局选项
const layoutOptions = [
  {
    value: 'default',
    label: '默认',
    previewClass: 'preview-default'
  },
  {
    value: 'left',
    label: '左侧',
    previewClass: 'preview-left'
  },
  {
    value: 'top',
    label: '顶部',
    previewClass: 'preview-top'
  }
]

// 关闭抽屉
const handleClose = () => {
  visible.value = false
}

// 布局切换
const handleLayoutChange = (layout) => {
  themeStore.setLayout(layout)
}

// 颜色切换
const handleColorChange = (color) => {
  themeStore.setPrimaryColor(color)
}

// 主菜单栏背景色切换
const handleSidebarBgColorChange = (color) => {
  themeStore.setSidebarBgColor(color)
}

// 菜单宽度变化
const handleMenuWidthChange = () => {
  if (menuWidthInput.value && menuWidthInput.value > 0) {
    themeStore.setMenuWidth(menuWidthInput.value)
  }
}

// 字体大小变化
const handleFontSizeChange = () => {
  if (fontSizeInput.value && fontSizeInput.value >= 12 && fontSizeInput.value <= 20) {
    themeStore.setFontSize(fontSizeInput.value)
  }
}

// 页面切换动画变化
const handlePageTransitionChange = () => {
  themeStore.setPageTransition(pageTransitionInput.value)
}

// 监听 store 变化，同步到本地变量
watch(
  () => themeStore.menuWidth,
  (val) => {
    menuWidthInput.value = val
  }
)

watch(
  () => themeStore.baseFontSize,
  (val) => {
    fontSizeInput.value = val
  }
)

watch(
  () => themeStore.pageTransition,
  (val) => {
    pageTransitionInput.value = val
  }
)
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
