<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock, Right, User } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import AppLogo from '../components/AppLogo.vue'
import { adminApi } from '../api/admin'
import { getErrorMessage } from '../api/http'
import { setSession } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)
const errorMessage = ref('')
const form = reactive({ username: '', password: '' })

const rules: FormRules = {
  username: [
    { required: true, message: '请输入管理员账号', trigger: 'blur' },
    {
      validator: (_rule, value: string, callback) => {
        if (value && !value.trim()) callback(new Error('账号不能只包含空格'))
        else callback()
      },
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    { max: 128, message: '密码不能超过 128 个字符', trigger: 'blur' },
  ],
}

async function submit() {
  if (loading.value || !formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  errorMessage.value = ''
  try {
    const result = await adminApi.login({ username: form.username.trim(), password: form.password })
    setSession(result.token, result.expires_in)
    const requested = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    const destination = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/dashboard'
    await router.replace(destination)
  } catch (error) {
    errorMessage.value = getErrorMessage(error, '登录失败，请检查账号和密码')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-story" aria-label="七橙科技管理后台">
      <div class="login-story__top"><AppLogo inverse /></div>
      <div class="login-story__body">
        <p class="login-story__kicker">软件定制 · 交付管理</p>
        <h1>从需求出发，<br />向交付前行。</h1>
        <p class="login-story__description">集中处理客户咨询，记录每一次跟进，让好想法一步步成为真正好用的软件。</p>
        <div class="workflow-sketch" aria-hidden="true">
          <div class="workflow-sketch__line"></div>
          <div class="workflow-sketch__step workflow-sketch__step--active"><i></i><span>需求梳理</span></div>
          <div class="workflow-sketch__step"><i></i><span>设计开发</span></div>
          <div class="workflow-sketch__step"><i></i><span>测试交付</span></div>
        </div>
      </div>
      <div class="login-story__footer">用合适的技术，解决真实的问题。</div>
    </section>

    <section class="login-form-section">
      <div class="login-mobile-logo"><AppLogo /></div>
      <div class="login-form-wrap">
        <div class="login-form-heading">
          <span class="login-form-heading__mark" aria-hidden="true"></span>
          <h2>欢迎回来</h2>
          <p>登录后查看和处理客户提交的项目需求</p>
        </div>
        <el-alert
          v-if="errorMessage"
          class="login-error"
          :title="errorMessage"
          type="error"
          show-icon
          :closable="false"
        />
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @keyup.enter="submit"
          @submit.prevent
        >
          <el-form-item label="管理员账号" prop="username">
            <el-input
              v-model="form.username"
              :prefix-icon="User"
              autocomplete="username"
              maxlength="64"
              placeholder="请输入管理员账号"
            />
          </el-form-item>
          <el-form-item label="登录密码" prop="password">
            <el-input
              v-model="form.password"
              :prefix-icon="Lock"
              type="password"
              autocomplete="current-password"
              placeholder="请输入登录密码"
              show-password
            />
          </el-form-item>
          <el-button class="login-submit" type="primary" native-type="submit" :loading="loading" @click="submit">
            <span>{{ loading ? '正在登录' : '登录管理后台' }}</span>
            <el-icon v-if="!loading"><Right /></el-icon>
          </el-button>
        </el-form>
        <p class="login-security">登录状态仅保存在当前浏览器，请勿在公共设备上保留会话。</p>
      </div>
      <footer class="login-form-footer">北京七橙科技有限公司</footer>
    </section>
  </main>
</template>

<style scoped>
.login-page { display: grid; min-height: 100vh; min-height: 100dvh; grid-template-columns: minmax(400px, .92fr) minmax(480px, 1.08fr); background: #fff; }
.login-story { position: relative; display: flex; overflow: hidden; padding: 38px clamp(36px, 5vw, 76px); flex-direction: column; color: #fff; background: var(--ink); }
.login-story::before { position: absolute; right: -190px; bottom: -210px; width: 520px; height: 520px; border: 1px solid rgba(255,255,255,.07); border-radius: 50%; box-shadow: 0 0 0 70px rgba(255,255,255,.018), 0 0 0 140px rgba(255,255,255,.012); content: ''; }
.login-story__top, .login-story__footer, .login-story__body { position: relative; z-index: 1; }
.login-story__body { width: min(100%, 510px); margin: auto 0; padding: 70px 0; }
.login-story__kicker { margin: 0 0 24px; color: #ff9b70; font-size: 13px; letter-spacing: .16em; }
.login-story h1 { margin: 0; font-size: clamp(42px, 4.4vw, 64px); line-height: 1.25; letter-spacing: -.055em; }
.login-story__description { max-width: 410px; margin: 27px 0 0; color: rgba(255,255,255,.58); font-size: 15px; line-height: 2; }
.workflow-sketch { position: relative; display: flex; max-width: 420px; margin-top: 65px; justify-content: space-between; }
.workflow-sketch__line { position: absolute; left: 8px; right: 28px; top: 7px; height: 1px; background: rgba(255,255,255,.16); }
.workflow-sketch__step { position: relative; display: flex; align-items: flex-start; flex-direction: column; gap: 14px; color: rgba(255,255,255,.42); font-size: 12px; }
.workflow-sketch__step i { width: 15px; height: 15px; border: 4px solid var(--ink); border-radius: 50%; background: #597083; box-shadow: 0 0 0 1px #597083; }
.workflow-sketch__step--active { color: #fff; }
.workflow-sketch__step--active i { background: var(--orange); box-shadow: 0 0 0 1px var(--orange); }
.login-story__footer { color: rgba(255,255,255,.3); font-size: 12px; }
.login-form-section { display: flex; min-height: 100%; padding: 40px; align-items: center; justify-content: center; flex-direction: column; }
.login-form-wrap { width: min(100%, 400px); margin: auto; }
.login-form-heading { position: relative; margin-bottom: 36px; }
.login-form-heading__mark { display: block; width: 26px; height: 4px; margin-bottom: 25px; background: var(--orange); }
.login-form-heading h2 { margin: 0; color: var(--ink); font-size: 30px; letter-spacing: -.04em; }
.login-form-heading p { margin: 11px 0 0; color: var(--muted); font-size: 14px; line-height: 1.7; }
.login-error { margin-bottom: 20px; }
.login-form-wrap :deep(.el-form-item) { margin-bottom: 23px; }
.login-form-wrap :deep(.el-form-item__label) { padding-bottom: 8px; color: #334d62; font-size: 13px; font-weight: 600; }
.login-form-wrap :deep(.el-input__wrapper) { min-height: 48px; padding: 1px 15px; box-shadow: 0 0 0 1px #d8e1e8 inset; }
.login-form-wrap :deep(.el-input__wrapper.is-focus) { box-shadow: 0 0 0 1.5px var(--orange-dark) inset; }
.login-submit { display: flex; width: 100%; min-height: 48px; margin-top: 7px; justify-content: center; gap: 10px; }
.login-security { margin: 23px 0 0; color: #8796a4; font-size: 12px; line-height: 1.7; text-align: center; }
.login-form-footer { margin-top: auto; padding-top: 35px; color: #9aa7b2; font-size: 11px; }
.login-mobile-logo { display: none; }

@media (max-width: 900px) {
  .login-page { grid-template-columns: minmax(330px, .8fr) minmax(420px, 1.2fr); }
  .login-story { padding: 30px; }
  .login-story h1 { font-size: 43px; }
}

@media (max-width: 740px) {
  .login-page { display: block; background: #f5f7fa; }
  .login-story { display: none; }
  .login-form-section { min-height: 100vh; min-height: 100dvh; padding: 28px 22px; justify-content: flex-start; }
  .login-mobile-logo { display: block; width: 100%; margin-bottom: 50px; }
  .login-form-wrap { padding: 28px 24px; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
  .login-form-heading { margin-bottom: 28px; }
  .login-form-heading h2 { font-size: 27px; }
  .login-form-footer { margin-top: 34px; padding-top: 0; }
}
</style>
