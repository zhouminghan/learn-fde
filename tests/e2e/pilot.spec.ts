import { expect, test } from '@playwright/test'

test('30 天 Pilot 可开始、推进并恢复进度', async ({ page }) => {
  await page.goto('pilot/')
  await page.waitForSelector('html[data-app-hydrated="true"]')

  await expect(page.getByRole('heading', { name: '30-Day Enterprise AI Pilot' })).toBeVisible()
  await expect(page.getByText('客户背景')).toBeVisible()

  await page.getByText('先访谈一线客服与 IT，再访谈管理层').click()
  await page.getByRole('button', { name: /确认决策/ }).click()

  await expect(page.getByText('决策：先访谈一线客服与 IT，再访谈管理层')).toBeVisible()

  await page.reload()
  await page.waitForSelector('html[data-app-hydrated="true"]')
  await expect(page.getByText('决策：先访谈一线客服与 IT，再访谈管理层')).toBeVisible()
})

test('30 天 Pilot 可完整走通 8 阶段并生成通过报告', async ({ page }) => {
  await page.goto('pilot/')
  await page.waitForSelector('html[data-app-hydrated="true"]')

  const confirmDecision = page.getByRole('button', { name: '确认决策' })
  const saveDeliverable = page.getByRole('button', { name: '保存并完成' })

  for (let i = 0; i < 18; i += 1) {
    const isDecision = await confirmDecision.isVisible()
    if (isDecision) {
      await page.locator('.pilot__option').first().click()
      await confirmDecision.click()
    } else {
      await page.locator('.pilot__textarea').fill('测试交付物记录')
      await saveDeliverable.click()
    }
    await expect(page.getByText(/已完成 \d+ \/ 18 个任务/)).toContainText(`${i + 1} / 18`, { timeout: 15_000 })
  }

  await expect(page.getByText(/已完成 18 \/ 18 个任务/)).toBeVisible()
  await page.getByRole('button', { name: /完成项目并生成交付报告/ }).click()

  await expect(page.getByText(/通过：总分/)).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText(/总分：/)).toBeVisible()
})
