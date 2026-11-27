<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Menu, SwitchButton, UserFilled } from '@element-plus/icons-vue'
import SidebarNav from '../components/SidebarNav.vue'
import { clearSession } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const mobileMenuOpen = ref(false)
const pageTitle = computed(() => String(route.meta.title || '管理后台'))

function logout() {
  clearSession()
  router.replace({ name: 'login' })
}
</script>

<template>
  <a class="skip-link" href="#main-content">跳到主要内容</a>
  <div class="admin-layout">
    <aside class="admin-sidebar"><SidebarNav /></aside>
    <el-drawer
      v-model="mobileMenuOpen"
      class="sidebar-drawer"
      direction="ltr"
      size="268px"
      :with-header="false"
    >
      <SidebarNav @navigate="mobileMenuOpen = false" />
    </el-drawer>

    <div class="admin-workspace">
      <header class="admin-header">
        <div class="admin-header__left">
          <button class="mobile-menu-button" type="button" aria-label="打开导航" @click="mobileMenuOpen = true">
            <el-icon :size="22"><Menu /></el-icon>
          </button>
          <div>
            <span class="admin-header__section">七橙管理后台</span>
            <strong>{{ pageTitle }}</strong>
          </div>
        </div>
        <div class="admin-header__right">
          <div class="admin-user">
            <span class="admin-user__avatar"><el-icon><UserFilled /></el-icon></span>
            <span>管理员</span>
          </div>
          <span class="admin-header__divider"></span>
          <el-button class="logout-button" text @click="logout">
            <el-icon><SwitchButton /></el-icon>
            <span class="logout-button__label">退出登录</span>
          </el-button>
        </div>
      </header>
      <main id="main-content" class="admin-main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-layout { display: grid; min-height: 100vh; grid-template-columns: 236px minmax(0, 1fr); }
.admin-sidebar { position: sticky; top: 0; height: 100vh; height: 100dvh; z-index: 20; }
.admin-workspace { min-width: 0; }
.admin-header { position: sticky; top: 0; z-index: 15; display: flex; height: 72px; padding: 0 30px; align-items: center; justify-content: space-between; gap: 20px; border-bottom: 1px solid var(--line); background: rgba(255,255,255,.96); backdrop-filter: blur(12px); }
.admin-header__left { display: flex; align-items: center; gap: 14px; }
.admin-header__left > div { display: flex; flex-direction: column; gap: 2px; }
.admin-header__left strong { font-size: 15px; }
.admin-header__section { color: var(--muted); font-size: 10px; }
.admin-header__right, .admin-user { display: flex; align-items: center; }
.admin-header__right { gap: 16px; }
.admin-user { gap: 9px; color: #40576a; font-size: 13px; }
.admin-user__avatar { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 50%; color: var(--ink); background: #edf1f5; }
.admin-header__divider { width: 1px; height: 22px; background: var(--line); }
.logout-button { display: inline-flex; gap: 6px; color: var(--muted); }
.mobile-menu-button { display: none; width: 40px; height: 40px; padding: 0; place-items: center; border: 0; border-radius: 8px; background: transparent; cursor: pointer; }
.admin-main { width: min(100%, 1540px); margin: 0 auto; padding: 30px; }

@media (max-width: 900px) {
  .admin-layout { display: block; }
  .admin-sidebar { display: none; }
  .mobile-menu-button { display: grid; }
  .admin-header { height: 64px; padding: 0 20px; }
  .admin-main { padding: 24px 20px; }
}

@media (max-width: 520px) {
  .admin-header { padding: 0 14px; }
  .admin-header__section { display: none; }
  .admin-header__left { gap: 7px; }
  .admin-user > span:last-child, .admin-header__divider, .logout-button__label { display: none; }
  .admin-header__right { gap: 8px; }
  .admin-main { padding: 20px 14px 28px; }
}
</style>

<style>
.sidebar-drawer .el-drawer__body { padding: 0; background: var(--ink); }
</style>
