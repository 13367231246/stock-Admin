<template>
  <div class="login-page" :class="{ 'is-dark': themeStore.isDark }">
    <div class="login-page__bg">
      <div class="login-page__orb login-page__orb--1" />
      <div class="login-page__orb login-page__orb--2" />
      <div class="login-page__grid" />
    </div>

    <div class="login-page__panel">
      <section class="login-page__brand">
        <div class="login-page__logo">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="currentColor" />
          </svg>
        </div>
        <h1>{{ appTitle }}</h1>
        <p>后台管理系统，安全登录后进入控制台</p>
        <ul class="login-page__features">
          <li>实时行情与智能选股</li>
          <li>用户权限与资源管理</li>
          <li>多主题个性化配置</li>
        </ul>
      </section>

      <section class="login-page__form-wrap">
        <div class="login-page__form-card">
          <div class="login-page__form-header">
            <h2>欢迎登录</h2>
            <p>请输入管理员账号和密码</p>
          </div>

          <a-form
            ref="formRef"
            :model="loginForm"
            :rules="rules"
            layout="vertical"
            size="large"
            @finish="handleSubmit"
          >
            <a-form-item name="username" label="账号">
              <a-input v-model:value="loginForm.username" placeholder="管理员账号" allow-clear>
                <template #prefix><UserOutlined /></template>
              </a-input>
            </a-form-item>

            <a-form-item name="password" label="密码">
              <a-input-password v-model:value="loginForm.password" placeholder="登录密码" allow-clear>
                <template #prefix><LockOutlined /></template>
              </a-input-password>
            </a-form-item>

            <a-form-item>
              <a-button type="primary" html-type="submit" class="login-page__submit" :loading="submitting" block>
                登 录
              </a-button>
            </a-form-item>
          </a-form>

          <div class="login-page__footer">
            <a-button type="link" @click="themeStore.toggleTheme()">
              <template #icon>
                <BulbOutlined v-if="themeStore.isDark" />
                <BgColorsOutlined v-else />
              </template>
              {{ themeStore.isDark ? '浅色模式' : '深色模式' }}
            </a-button>
          </div>
        </div>
      </section>
    </div>

    <a-modal
      v-model:open="captchaVisible"
      title="安全验证"
      :width="400"
      :mask-closable="false"
      :footer="null"
      destroy-on-close
      class="login-captcha-dialog"
      @after-close="handleCaptchaClosed"
    >
      <p class="login-page__captcha-tip">请完成滑块验证后继续登录</p>
      <SliderCaptcha
        v-if="captchaVisible"
        :username="loginForm.username"
        @success="handleCaptchaSuccess"
      />
    </a-modal>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BgColorsOutlined, BulbOutlined, LockOutlined, UserOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import SliderCaptcha from '@/components/slider-captcha/index.vue'
import { useThemeStore } from '@/stores/modules/theme-store'
import { useUserStore } from '@/stores/modules/user-store'

defineOptions({ name: 'Login' })

const appTitle = import.meta.env.VITE_APP_TITLE || '智能选股系统'
const route = useRoute()
const router = useRouter()
const themeStore = useThemeStore()
const userStore = useUserStore()

const formRef = ref(null)
const submitting = ref(false)
const captchaVisible = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' }
  ]
}

function handleSubmit() {
  if (submitting.value) return
  captchaVisible.value = true
}

async function handleCaptchaSuccess() {
  captchaVisible.value = false
  submitting.value = true

  try {
    await userStore.login({
      username: loginForm.username.trim(),
      password: loginForm.password
    })
    message.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    router.replace(redirect)
  } catch {
    // 错误由拦截器提示
  } finally {
    submitting.value = false
  }
}

function handleCaptchaClosed() {
  submitting.value = false
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
