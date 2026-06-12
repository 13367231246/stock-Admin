<template>
  <a-menu
    :mode="mode"
    :theme="menuTheme"
    :selected-keys="selectedKeys"
    :open-keys="openKeys"
    class="app-menu"
    @openChange="handleOpenChange"
    @click="handleClick"
  >
    <AppMenuItems :items="items" />
  </a-menu>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppMenuItems from './AppMenuItems.vue'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  mode: {
    type: String,
    default: 'inline'
  },
  selectedKey: {
    type: String,
    default: ''
  },
  defaultOpenKeys: {
    type: Array,
    default: () => []
  },
  menuTheme: {
    type: String,
    default: 'dark'
  }
})

const router = useRouter()
const openKeys = ref([...props.defaultOpenKeys])

const selectedKeys = computed(() => (props.selectedKey ? [props.selectedKey] : []))

watch(
  () => props.defaultOpenKeys,
  (value) => {
    openKeys.value = [...value]
  },
  { deep: true }
)

function handleOpenChange(keys) {
  openKeys.value = keys
}

function handleClick({ key }) {
  if (key) {
    router.push(key)
  }
}
</script>
