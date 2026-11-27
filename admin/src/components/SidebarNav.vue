<script setup lang="ts">
import { Odometer, Tickets } from '@element-plus/icons-vue'
import AppLogo from './AppLogo.vue'

const emit = defineEmits<{ navigate: [] }>()

const navigation = [
  { to: '/dashboard', label: '工作台', icon: Odometer },
  { to: '/project-requests', label: '项目需求', icon: Tickets },
]
</script>

<template>
  <div class="sidebar-content">
    <div class="sidebar-brand"><AppLogo inverse /></div>
    <div class="sidebar-caption">交付管理</div>
    <nav class="sidebar-nav" aria-label="主导航">
      <router-link
        v-for="item in navigation"
        :key="item.to"
        :to="item.to"
        class="sidebar-nav__item"
        active-class="sidebar-nav__item--active"
        @click="emit('navigate')"
      >
        <el-icon :size="19"><component :is="item.icon" /></el-icon>
        <span>{{ item.label }}</span>
      </router-link>
    </nav>
    <div class="sidebar-note">
      <span class="sidebar-note__mark" aria-hidden="true"></span>
      <p>认真记录每一次沟通<br />让需求稳步走向交付</p>
    </div>
    <div class="sidebar-footer">北京七橙科技有限公司</div>
  </div>
</template>

<style scoped>
.sidebar-content { display: flex; min-height: 100%; height: 100%; flex-direction: column; color: #fff; background: var(--ink); }
.sidebar-brand { padding: 27px 24px 35px; }
.sidebar-caption { padding: 0 25px 12px; color: rgba(255,255,255,.42); font-size: 11px; letter-spacing: .14em; }
.sidebar-nav { display: flex; flex-direction: column; gap: 6px; padding: 0 14px; }
.sidebar-nav__item { position: relative; display: flex; min-height: 48px; padding: 0 14px; align-items: center; gap: 12px; border-radius: 8px; color: rgba(255,255,255,.66); font-size: 14px; font-weight: 500; transition: color .18s, background .18s; }
.sidebar-nav__item:hover { color: #fff; background: rgba(255,255,255,.06); }
.sidebar-nav__item--active { color: #fff; background: rgba(255,255,255,.1); }
.sidebar-nav__item--active::before { position: absolute; left: -14px; width: 3px; height: 24px; border-radius: 0 3px 3px 0; background: var(--orange); content: ''; }
.sidebar-nav__item--active .el-icon { color: #ff8b58; }
.sidebar-note { display: flex; margin: auto 22px 24px; padding-top: 24px; gap: 10px; border-top: 1px solid rgba(255,255,255,.1); }
.sidebar-note__mark { width: 7px; height: 7px; margin-top: 6px; flex: 0 0 auto; background: var(--orange); transform: rotate(45deg); }
.sidebar-note p { margin: 0; color: rgba(255,255,255,.46); font-size: 12px; line-height: 1.9; }
.sidebar-footer { padding: 0 24px 25px; color: rgba(255,255,255,.28); font-size: 10px; }
</style>
