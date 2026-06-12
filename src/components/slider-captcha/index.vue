<template>
  <div class="slider-captcha">
    <div v-if="loading" class="slider-captcha__loading">
      <LoadingOutlined spin />
      <span>加载验证码...</span>
    </div>

    <template v-else-if="captchaData">
      <div class="slider-captcha__panel" :style="panelStyle">
        <img class="slider-captcha__bg" :src="captchaData.backgroundImage" alt="验证码背景" draggable="false" />
        <img
          class="slider-captcha__piece"
          :src="captchaData.templateImage"
          alt="验证码滑块"
          draggable="false"
          :style="pieceStyle"
        />
        <div v-if="verifying" class="slider-captcha__mask">
          <LoadingOutlined spin />
        </div>
      </div>

      <div class="slider-captcha__track" :style="trackStyle">
        <div class="slider-captcha__track-fill" :style="{ width: `${sliderLeft + thumbSize / 2}px` }" />
        <span class="slider-captcha__track-text">{{ trackText }}</span>
        <div
          class="slider-captcha__thumb"
          :class="{ 'is-dragging': dragging, 'is-success': verified, 'is-error': hasError }"
          :style="{ transform: `translateX(${sliderLeft}px)` }"
          @mousedown="handleDragStart"
          @touchstart.prevent="handleDragStart"
        >
          <CheckOutlined v-if="verified" />
          <CloseOutlined v-else-if="hasError" />
          <DoubleRightOutlined v-else />
        </div>
      </div>

      <div class="slider-captcha__actions">
        <a-button type="link" :disabled="verifying" @click="loadCaptcha">刷新验证码</a-button>
      </div>
    </template>

    <a-empty v-else description="验证码加载失败">
      <a-button type="primary" @click="loadCaptcha">重新加载</a-button>
    </a-empty>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { CheckOutlined, CloseOutlined, DoubleRightOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import { generateAdminCaptcha, verifyAdminCaptcha } from '@/api/modules/admin-captcha-api.js'

const props = defineProps({
  username: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['success', 'error'])

const loading = ref(false)
const verifying = ref(false)
const verified = ref(false)
const hasError = ref(false)
const captchaId = ref('')
const captchaData = ref(null)
const sliderLeft = ref(0)
const dragging = ref(false)
const trackList = ref([])
const dragStartTime = ref(0)
const dragStartX = ref(0)
const dragStartY = ref(0)

const thumbSize = 40
const displayWidth = 310

const trackStyle = computed(() => ({
  width: `${displayWidth}px`,
  margin: '12px auto 0'
}))

const panelStyle = computed(() => {
  if (!captchaData.value) return {}
  const scale = displayWidth / captchaData.value.backgroundImageWidth
  return {
    width: `${displayWidth}px`,
    height: `${captchaData.value.backgroundImageHeight * scale}px`
  }
})

const pieceStyle = computed(() => {
  if (!captchaData.value) return {}
  const scale = displayWidth / captchaData.value.backgroundImageWidth
  return {
    width: `${captchaData.value.templateImageWidth * scale}px`,
    height: `${captchaData.value.templateImageHeight * scale}px`,
    left: `${sliderLeft.value}px`,
    top: '0'
  }
})

const trackText = computed(() => {
  if (verified.value) return '验证通过'
  if (hasError.value) return '验证失败，请重试'
  if (dragging.value) return '松开完成验证'
  return '按住滑块拖动完成拼图'
})

function getScale() {
  if (!captchaData.value) return 1
  return displayWidth / captchaData.value.backgroundImageWidth
}

function getPieceWidth() {
  if (!captchaData.value) return 0
  return captchaData.value.templateImageWidth * getScale()
}

function getMaxSlide() {
  if (!captchaData.value) return 0
  return Math.max(0, displayWidth - getPieceWidth())
}

function getDisplayMetrics() {
  const scale = getScale()
  const panelHeight = captchaData.value.backgroundImageHeight * scale
  const pieceWidth = captchaData.value.templateImageWidth * scale
  const pieceHeight = captchaData.value.templateImageHeight * scale

  return {
    bgImageWidth: displayWidth,
    bgImageHeight: Math.round(panelHeight),
    templateImageWidth: Math.round(pieceWidth),
    templateImageHeight: Math.round(pieceHeight)
  }
}

function resetSlider() {
  sliderLeft.value = 0
  dragging.value = false
  verified.value = false
  hasError.value = false
  trackList.value = []
  dragStartTime.value = 0
  dragStartX.value = 0
  dragStartY.value = 0
}

async function loadCaptcha() {
  loading.value = true
  resetSlider()
  captchaData.value = null

  try {
    const res = await generateAdminCaptcha()
    const payload = res.data || {}
    captchaId.value = payload.id
    captchaData.value = payload.captcha || null
  } catch {
    captchaData.value = null
    emit('error')
  } finally {
    loading.value = false
  }
}

function appendTrack(type, event) {
  const clientX = event.touches ? event.touches[0].clientX : event.clientX
  const clientY = event.touches ? event.touches[0].clientY : event.clientY

  trackList.value.push({
    x: Math.round(clientX - dragStartX.value),
    y: Math.round(clientY - dragStartY.value),
    t: Date.now() - dragStartTime.value,
    type
  })
}

function handleDragStart(event) {
  if (verified.value || verifying.value || !captchaData.value) return

  dragging.value = true
  hasError.value = false
  dragStartTime.value = Date.now()
  trackList.value = []

  const startX = event.touches ? event.touches[0].clientX : event.clientX
  const startY = event.touches ? event.touches[0].clientY : event.clientY
  dragStartX.value = startX
  dragStartY.value = startY
  appendTrack('down', event)

  const originLeft = sliderLeft.value

  const onMove = (moveEvent) => {
    const currentX = moveEvent.touches ? moveEvent.touches[0].clientX : moveEvent.clientX
    const delta = currentX - startX
    const maxSlide = getMaxSlide()
    sliderLeft.value = Math.min(Math.max(originLeft + delta, 0), maxSlide)
    appendTrack('move', moveEvent)
  }

  const onEnd = async (endEvent) => {
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onEnd)
    document.removeEventListener('touchmove', onMove)
    document.removeEventListener('touchend', onEnd)
    dragging.value = false
    appendTrack('up', endEvent)
    await submitVerify()
  }

  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onEnd)
  document.addEventListener('touchmove', onMove, { passive: false })
  document.addEventListener('touchend', onEnd)
}

async function submitVerify() {
  if (!captchaData.value || !captchaId.value) return

  verifying.value = true
  const metrics = getDisplayMetrics()
  const stopTime = Date.now()

  try {
    const res = await verifyAdminCaptcha({
      id: captchaId.value,
      username: props.username,
      data: {
        ...metrics,
        startTime: dragStartTime.value,
        stopTime,
        left: Math.round(sliderLeft.value),
        top: 0,
        trackList: trackList.value
      }
    })

    verified.value = true
    emit('success', res.data)
  } catch {
    hasError.value = true
    emit('error')
    setTimeout(() => {
      loadCaptcha()
    }, 600)
  } finally {
    verifying.value = false
  }
}

watch(
  () => props.username,
  () => {
    if (captchaData.value) {
      loadCaptcha()
    }
  }
)

onMounted(() => {
  loadCaptcha()
})

onUnmounted(() => {
  dragging.value = false
})

defineExpose({
  reload: loadCaptcha
})
</script>

<style lang="scss" scoped>
.slider-captcha {
  width: 100%;

  &__loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 180px;
    color: var(--text-color-secondary);
    font-size: 18px;
  }

  &__panel {
    position: relative;
    margin: 0 auto;
    overflow: hidden;
    border-radius: 8px;
    border: 1px solid var(--border-color-lighter);
    background: var(--bg-color-page);
  }

  &__bg {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    user-select: none;
  }

  &__piece {
    position: absolute;
    top: 0;
    left: 0;
    user-select: none;
    pointer-events: none;
  }

  &__mask {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.35);
    color: #fff;
    font-size: 24px;
  }

  &__track {
    position: relative;
    height: 40px;
    border-radius: 20px;
    background: var(--bg-color-page);
    border: 1px solid var(--border-color-lighter);
    overflow: hidden;
  }

  &__track-fill {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    background: rgba(var(--primary-color-rgb), 0.15);
    pointer-events: none;
  }

  &__track-text {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: var(--text-color-secondary);
    user-select: none;
    pointer-events: none;
  }

  &__thumb {
    position: absolute;
    top: 0;
    left: 0;
    width: 40px;
    height: 40px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--primary-color);
    color: #fff;
    cursor: grab;
    box-shadow: 0 2px 8px rgba(var(--primary-color-rgb), 0.35);
    transition: background 0.2s;

    &.is-dragging {
      cursor: grabbing;
    }

    &.is-success {
      background: var(--success-color);
    }

    &.is-error {
      background: var(--danger-color);
    }
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 8px;
  }
}
</style>
