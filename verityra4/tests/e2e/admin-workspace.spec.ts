import { existsSync } from "node:fs"
import { test, expect } from "@playwright/test"
import { loadEnvFile } from "node:process"
if (existsSync(".env") && !process.env.ADMIN_INITIAL_EMAIL) loadEnvFile()
test("admin outlet fills its viewport, keeps one copy and supports keyboard navigation", async ({
  page,
}) => {
  test.setTimeout(180000)
  const { ADMIN_INITIAL_EMAIL: email, ADMIN_INITIAL_PASSWORD: password } =
    process.env
  test.skip(!email || !password, "Local admin test account required")
  const palette = () =>
    page.locator("body").evaluate((body) => {
      const css = getComputedStyle(body)
      return [
        "--card",
        "--muted",
        "--foreground",
        "--muted-foreground",
        "--primary",
        "--primary-hover",
        "--border",
        "--ring",
        "--score-accent",
      ].map((token) => css.getPropertyValue(token).trim())
    })
  await page.goto("/")
  const publicPalette = await palette()
  expect(publicPalette).not.toContain("")
  await page.goto("/signin", { waitUntil: "networkidle" })
  await page.locator('[name="email"]').fill(email!)
  await page.locator('[name="password"]').fill(password!)
  await page.locator('button[type="submit"]').click()
  await page.waitForURL(/\/admin/, { timeout: 45000 })
  const outlet = page.locator("[data-admin-outlet]")
  await expect(outlet).toHaveCount(1)
  await expect.poll(palette).toEqual(publicPalette)
  await expect(outlet.locator("h1")).toHaveCSS("color", "rgb(11, 38, 86)")
  await expect(
    outlet.getByRole("link", { name: "Create test series" })
  ).toHaveCSS("background-color", "rgb(7, 84, 249)")
  await expect(page.locator("main")).toHaveCount(1)
  for (const width of [
    320, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1536, 1920, 2560,
  ]) {
    await page.setViewportSize({ width, height: 900 })
    const available = width - (width < 1024 ? 0 : width < 1440 ? 56 : 224)
    await expect
      .poll(() =>
        outlet.evaluate((e) => Math.round(e.getBoundingClientRect().width))
      )
      .toBe(available)
    await expect
      .poll(() => outlet.evaluate((e) => e.scrollWidth - e.clientWidth))
      .toBeLessThanOrEqual(1)
  }
  await expect(outlet.locator("dl > div")).toHaveCount(4)
  await expect(
    outlet.getByRole("link", { name: /Review required/ })
  ).toHaveAttribute("href", "/admin/submissions?review=REVIEW_REQUIRED")
  for (const [tab, heading] of [
    ["Scores", "Score distribution"],
    ["Payments", "Payments"],
    ["Grading", "Evaluation pipeline"],
  ]) {
    await page.getByRole("tab", { name: tab, exact: true }).click()
    await expect(
      outlet.getByRole("heading", { name: heading, exact: true })
    ).toBeVisible()
  }
  await page.keyboard.press("Control+b")
  await expect.poll(() => outlet.evaluate((e) => e.clientWidth)).toBe(2504)
  await page.keyboard.press("Control+k")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await page.setViewportSize({ width: 390, height: 844 })
  await expect
    .poll(() =>
      page
        .locator("[data-sidebar=trigger]")
        .evaluate((e) => e.getBoundingClientRect().height)
    )
    .toBeGreaterThanOrEqual(44)
  await page.getByRole("button", { name: "Toggle Sidebar" }).click()
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Students", exact: true })
    .click()
  await expect(page).toHaveURL(/admin\/students/, { timeout: 30000 })
  await expect(
    page.getByRole("heading", { name: "Students", exact: true })
  ).toBeVisible({ timeout: 45000 })
  await expect(page.getByRole("dialog")).toHaveCount(0)
  const toggle = page.locator("[data-admin-record] summary").first()
  if (await toggle.count()) {
    await toggle.click()
    await expect(page.locator("[data-admin-record][open]")).toHaveCount(1)
  }
})
