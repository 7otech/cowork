import { computed, reactive } from 'vue'

const TOKEN_KEY = 'qicheng_admin_token'
const EXPIRES_AT_KEY = 'qicheng_admin_expires_at'

const state = reactive({
  token: localStorage.getItem(TOKEN_KEY) || '',
  expiresAt: Number(localStorage.getItem(EXPIRES_AT_KEY)) || 0,
})

export function isAuthenticated(): boolean {
  if (!state.token) return false
  if (state.expiresAt && state.expiresAt <= Date.now()) {
    clearSession()
    return false
  }
  return true
}

export function setSession(token: string, expiresIn: number): void {
  state.token = token
  state.expiresAt = Date.now() + expiresIn * 1000
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(EXPIRES_AT_KEY, String(state.expiresAt))
}

export function clearSession(): void {
  state.token = ''
  state.expiresAt = 0
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(EXPIRES_AT_KEY)
}

export function useAuth() {
  return {
    token: computed(() => state.token),
    authenticated: computed(isAuthenticated),
    setSession,
    clearSession,
  }
}

window.addEventListener('storage', (event) => {
  if (event.key === TOKEN_KEY) state.token = event.newValue || ''
  if (event.key === EXPIRES_AT_KEY) state.expiresAt = Number(event.newValue) || 0
})
