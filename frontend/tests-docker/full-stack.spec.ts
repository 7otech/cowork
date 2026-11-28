import { expect, test } from '@playwright/test'

const adminUsername = process.env.ADMIN_USERNAME || 'admin'
const adminPassword = process.env.ADMIN_PASSWORD
const adminBaseURL = process.env.E2E_ADMIN_URL || 'http://127.0.0.1:8081'
const apiBaseURL = (process.env.E2E_API_URL || 'http://127.0.0.1:3000').replace(/\/$/, '')
const testPrefix = process.env.E2E_TEST_PREFIX || 'Docker集成测试'

test('website request persists and can be processed in the admin app', async ({ page, request }) => {
  test.skip(!adminPassword, 'Set ADMIN_PASSWORD to run Docker integration tests')

  const unique = `${testPrefix}-${Date.now()}`
  const detail = '用于验证官网、Rust API、MySQL 与 Vue 管理后台完整链路的自动化测试需求。'
  const unauthorized = await request.get(`${apiBaseURL}/api/admin/project-requests`)
  expect(unauthorized.status()).toBe(401)

  await page.goto('/#contact')
  await page.locator('input[name="name"]').fill(unique)
  await page.locator('input[name="contact"]').fill('integration@example.com')
  await page.locator('select[name="type"]').selectOption({ label: '企业管理系统' })
  await page.locator('select[name="budget"]').selectOption({ label: '10–30 万元' })
  await page.locator('textarea[name="detail"]').fill(detail)
  await page.getByRole('button', { name: '提交项目需求' }).click()
  await expect(page.getByText('需求单已生成', { exact: true })).toBeVisible()
  const brief = await page.locator('.brief-result pre').innerText()
  const id = brief.match(/需求编号：([0-9a-f-]+)/)?.[1]
  expect(id).toBeTruthy()

  const login = await request.post(`${apiBaseURL}/api/admin/login`, {
    data: { username: adminUsername, password: adminPassword },
  })
  expect(login.ok()).toBe(true)
  const { token } = await login.json()
  const headers = { Authorization: `Bearer ${token}` }
  const list = await request.get(`${apiBaseURL}/api/admin/project-requests?keyword=${encodeURIComponent(unique)}`, { headers })
  expect(list.ok()).toBe(true)
  const listBody = await list.json()
  expect(listBody.total).toBe(1)
  expect(listBody.items[0]).toMatchObject({ id, name: unique, status: 'pending', detail })

  await page.goto(`${adminBaseURL}/login`)
  await page.getByPlaceholder('请输入管理员账号').fill(adminUsername)
  await page.getByPlaceholder('请输入登录密码').fill(adminPassword)
  await page.getByRole('button', { name: '登录管理后台' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText('全部需求', { exact: true })).toBeVisible()
  await page.screenshot({ path: 'artifacts/docker-admin-dashboard.png', fullPage: true })

  await page.goto(`${adminBaseURL}/project-requests?id=${id}`)
  await expect(page.locator('.request-drawer')).toBeVisible()
  await expect(page.locator('.detail-overview h2')).toHaveText(unique)
  await expect(page.locator('.detail-description')).toHaveText(detail)
  await page.locator('.detail-edit-section .el-select').click()
  await page.getByRole('option', { name: '已完成' }).click()
  await page.getByPlaceholder('记录沟通时间、客户诉求、报价情况或下一步安排').fill('Docker 端到端测试已完成跟进。')
  await page.getByRole('button', { name: '保存跟进信息' }).click()
  await expect(page.getByText('跟进信息已保存')).toBeVisible()

  const updated = await request.get(`${apiBaseURL}/api/admin/project-requests/${id}`, { headers })
  expect((await updated.json()).status).toBe('completed')
  await page.screenshot({ path: 'artifacts/docker-admin-request.png', fullPage: true })
})
