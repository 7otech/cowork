import { expect, test } from '@playwright/test'

test('desktop content and primary interactions work', async ({ page }) => {
  const errors: string[] = []
  let submittedPayload: Record<string, string> | undefined
  await page.route('**/api/project-requests', async route => {
    submittedPayload = route.request().postDataJSON()
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: 'test-request-001' }) })
  })
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page).toHaveTitle(/七橙科技/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('把想法')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'artifacts/qicheng-desktop.png', fullPage: true })

  await page.locator('.stage-list').getByRole('tab').filter({ hasText: '持续运维' }).click()
  await expect(page.locator('#blueprint-panel h3')).toHaveText('持续运维')
  await expect(page.locator('#blueprint-panel')).toContainText('运行保障')

  await page.getByRole('tab', { name: '零售商城' }).click()
  await expect(page.locator('#solution-panel h3')).toHaveText('品牌新零售会员商城')
  await page.getByRole('tab', { name: 'AI 知识助手' }).click()
  await expect(page.locator('#solution-panel h3')).toHaveText('企业 AI 知识助手')

  await page.getByRole('button', { name: '我只有初步想法，可以开始沟通吗？' }).click()
  await expect(page.locator('#faq-answer-0')).toBeHidden()
  await page.getByRole('button', { name: '定制开发一套软件需要多久？' }).click()
  await expect(page.locator('#faq-answer-1')).toBeVisible()

  await page.locator('input[name="name"]').fill('测试用户')
  await page.locator('input[name="contact"]').fill('13800000000')
  await page.locator('select[name="type"]').selectOption({ label: '企业管理系统' })
  await page.locator('select[name="budget"]').selectOption({ label: '10–30 万元' })
  await page.locator('textarea[name="detail"]').fill('希望定制一套客户与订单管理系统，支持多人协作和角色权限管理。')
  await page.getByRole('button', { name: '提交项目需求' }).click()
  await expect(page.getByText('需求单已生成', { exact: true })).toBeVisible()
  expect(submittedPayload).toMatchObject({ name: '测试用户', project_type: '企业管理系统', budget: '10–30 万元' })
  await expect(page.locator('.brief-result pre')).toContainText('test-request-001')
  await expect(page.locator('.brief-result pre')).toContainText('测试用户')
  await expect(page.locator('.brief-result pre')).toContainText('企业管理系统')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '下载需求单' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('七橙科技-项目需求单.txt')
  await page.getByRole('button', { name: '返回修改需求' }).click()
  await expect(page.locator('input[name="name"]')).toHaveValue('测试用户')
  expect(errors).toEqual([])
})

test('submission failures keep the completed form intact', async ({ page }) => {
  await page.route('**/api/project-requests', route => route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ message: '服务暂时不可用，请稍后重试' }),
  }))
  await page.goto('/#contact')
  await page.locator('input[name="name"]').fill('测试用户')
  await page.locator('input[name="contact"]').fill('test@example.com')
  await page.locator('select[name="type"]').selectOption({ label: 'AI 应用集成' })
  await page.locator('textarea[name="detail"]').fill('希望建设一个带权限控制和答案来源的企业知识助手。')
  await page.getByRole('button', { name: '提交项目需求' }).click()
  await expect(page.getByRole('alert')).toHaveText('服务暂时不可用，请稍后重试')
  await expect(page.locator('input[name="name"]')).toHaveValue('测试用户')
  await expect(page.locator('textarea[name="detail"]')).toHaveValue('希望建设一个带权限控制和答案来源的企业知识助手。')
})
test('mobile navigation and layout work without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'artifacts/qicheng-mobile.png', fullPage: true })
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(hasOverflow).toBe(false)

  await page.getByRole('button', { name: '打开导航菜单' }).click()
  await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible()
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '服务能力' }).click()
  await expect(page.getByRole('button', { name: '打开导航菜单' })).toBeVisible()
  await expect(page).toHaveURL(/#services$/)
})
