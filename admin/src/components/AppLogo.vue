<script setup lang="ts">
withDefaults(defineProps<{ inverse?: boolean; compact?: boolean }>(), {
  inverse: false,
  compact: false,
})
</script>

<template>
  <div class="app-logo" :class="{ 'app-logo--inverse': inverse, 'app-logo--compact': compact }">
    <span class="app-logo__mark" aria-hidden="true">
      <i v-for="index in 7" :key="index" :style="{ transform: `rotate(${(index - 1) * (360 / 7)}deg)` }" />
      <b />
    </span>
    <span v-if="!compact" class="app-logo__text">
      <strong>七橙科技</strong>
      <small>项目需求管理</small>
    </span>
  </div>
</template>

<style scoped>
.app-logo { display: inline-flex; align-items: center; gap: 12px; color: var(--ink); }
.app-logo__mark { position: relative; display: inline-block; width: 40px; height: 40px; flex: 0 0 40px; }
.app-logo__mark i { position: absolute; left: 16px; top: 1px; width: 9px; height: 15px; border-radius: 9px 9px 4px 4px; background: var(--orange); transform-origin: 4.5px 19px; }
.app-logo__mark b { position: absolute; left: 17px; top: 17px; width: 7px; height: 7px; border-radius: 50%; background: #fff; }
.app-logo__text { display: flex; flex-direction: column; gap: 1px; }
.app-logo__text strong { font-size: 19px; letter-spacing: .08em; line-height: 1.4; }
.app-logo__text small { color: var(--muted); font-size: 10px; letter-spacing: .14em; }
.app-logo--inverse { color: #fff; }
.app-logo--inverse .app-logo__text small { color: rgba(255,255,255,.5); }
.app-logo--compact .app-logo__mark { margin: 0; }
</style>
