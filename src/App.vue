<template>
  <a-config-provider :locale="zhCN" :theme="antdTheme">
    <router-view />
  </a-config-provider>
</template>

<script setup>
import { computed } from 'vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { theme } from 'ant-design-vue'
import { useThemeStore } from '@/stores/modules/theme-store'

const themeStore = useThemeStore()

const antdTheme = computed(() => ({
  algorithm: themeStore.isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
  token: {
    colorPrimary: themeStore.primaryColor,
    borderRadius: 6,
    fontSize: themeStore.baseFontSize
  }
}))
</script>

<style lang="scss">
@import '@/styles/index.scss';
</style>
