<template>
  <template v-for="item in items" :key="item.path">
    <a-sub-menu v-if="item.children?.length" :key="item.path">
      <template v-if="item.icon" #icon>
        <component :is="item.icon" />
      </template>
      <template #title>{{ item.title }}</template>
      <AppMenuItems :items="item.children" />
    </a-sub-menu>
    <a-menu-item v-else :key="item.path">
      <template v-if="item.icon" #icon>
        <component :is="item.icon" />
      </template>
      {{ item.title }}
    </a-menu-item>
  </template>
</template>

<script setup>
defineOptions({ name: 'AppMenuItems' })

defineProps({
  items: {
    type: Array,
    default: () => []
  }
})
</script>
