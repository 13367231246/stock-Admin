<template>
  <a-drawer v-model:open="visible" :width="360" placement="right" :closable="false" class="theme-config-drawer">
    <template #title>
      <div class="drawer-header">
        <span class="drawer-title">主题配置</span>
        <CloseOutlined class="close-icon" @click="handleClose" />
      </div>
    </template>

    <div class="theme-config-content">
      <div class="config-section">
        <div class="config-label">布局</div>
        <div class="layout-options">
          <div
            v-for="layoutOption in layoutOptions"
            :key="layoutOption.value"
            class="layout-option"
            :class="{ active: themeStore.layout === layoutOption.value }"
            @click="handleLayoutChange(layoutOption.value)"
          >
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
              <CheckOutlined />
            </div>
          </div>
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">暗黑模式</div>
        <div class="config-value">
          <a-switch v-model:checked="themeStore.isDark" />
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">配色</div>
        <div class="config-value">
          <input type="color" class="color-input" :value="themeStore.primaryColor" @input="handleColorInput" />
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">快捷配色</div>
        <div class="quick-color-options">
          <div
            v-for="color in themeStore.quickColors"
            :key="color"
            class="color-option"
            :style="{ backgroundColor: color }"
            :class="{ active: themeStore.primaryColor === color }"
            @click="handleColorChange(color)"
          >
            <CheckOutlined v-if="themeStore.primaryColor === color" class="check-icon" />
          </div>
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">主菜单栏背景色</div>
        <div class="sidebar-bg-color-options">
          <div
            v-for="option in themeStore.sidebarBgColorOptions"
            :key="option.value"
            class="sidebar-bg-color-option"
            :style="{ backgroundColor: option.value }"
            :class="{ active: themeStore.sidebarBgColor === option.value }"
            :title="option.name"
            @click="handleSidebarBgColorChange(option.value)"
          >
            <CheckOutlined v-if="themeStore.sidebarBgColor === option.value" class="check-icon" />
            <span class="color-name">{{ option.name }}</span>
          </div>
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">菜单宽度</div>
        <div class="config-value config-value--narrow">
          <a-select v-model:value="menuWidthInput" style="width: 100%" @change="handleMenuWidthChange">
            <a-select-option v-for="width in menuWidthOptions" :key="width.value" :value="width.value">
              {{ width.label }}
            </a-select-option>
          </a-select>
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">字体大小</div>
        <div class="config-value">
          <a-input-number
            v-model:value="fontSizeInput"
            :min="12"
            :max="20"
            :step="0.5"
            style="width: 100%"
            @change="handleFontSizeChange"
          />
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">标签</div>
        <div class="config-value">
          <a-switch v-model:checked="themeStore.showTags" />
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">标签拖拽</div>
        <div class="config-value">
          <a-switch v-model:checked="themeStore.tagDraggable" />
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">页脚</div>
        <div class="config-value">
          <a-switch v-model:checked="themeStore.showFooter" />
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">头部固定</div>
        <div class="config-value">
          <a-switch v-model:checked="themeStore.fixedHeader" />
        </div>
      </div>

      <div class="config-section">
        <div class="config-label">页面切换动画</div>
        <div class="config-value config-value--wide">
          <a-select v-model:value="pageTransitionInput" style="width: 100%" @change="handlePageTransitionChange">
            <a-select-option value="">无动画</a-select-option>
            <a-select-option value="fade-in-linear">fade-in-linear</a-select-option>
            <a-select-option value="fade-in">fade-in</a-select-option>
            <a-select-option value="zoom-in-center">zoom-in-center</a-select-option>
            <a-select-option value="zoom-in-top">zoom-in-top</a-select-option>
            <a-select-option value="zoom-in-bottom">zoom-in-bottom</a-select-option>
          </a-select>
        </div>
      </div>
    </div>
  </a-drawer>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons-vue'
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

const menuWidthOptions = [
  { label: '200px', value: 200 },
  { label: '216px', value: 216 },
  { label: '240px', value: 240 },
  { label: '266px', value: 266 },
  { label: '280px', value: 280 },
  { label: '300px', value: 300 }
]

const layoutOptions = [
  { value: 'default', label: '默认', previewClass: 'preview-default' },
  { value: 'left', label: '左侧', previewClass: 'preview-left' },
  { value: 'top', label: '顶部', previewClass: 'preview-top' }
]

const handleClose = () => {
  visible.value = false
}

const handleLayoutChange = (layout) => {
  themeStore.setLayout(layout)
}

const handleColorChange = (color) => {
  themeStore.setPrimaryColor(color)
}

const handleColorInput = (event) => {
  themeStore.setPrimaryColor(event.target.value)
}

const handleSidebarBgColorChange = (color) => {
  themeStore.setSidebarBgColor(color)
}

const handleMenuWidthChange = () => {
  if (menuWidthInput.value && menuWidthInput.value > 0) {
    themeStore.setMenuWidth(menuWidthInput.value)
  }
}

const handleFontSizeChange = () => {
  if (fontSizeInput.value && fontSizeInput.value >= 12 && fontSizeInput.value <= 20) {
    themeStore.setFontSize(fontSizeInput.value)
  }
}

const handlePageTransitionChange = () => {
  themeStore.setPageTransition(pageTransitionInput.value)
}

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

.color-input {
  width: 48px;
  height: 32px;
  padding: 0;
  border: 1px solid var(--border-color-lighter);
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
}

.config-value--narrow {
  width: 120px;
}

.config-value--wide {
  width: 200px;
}
</style>
