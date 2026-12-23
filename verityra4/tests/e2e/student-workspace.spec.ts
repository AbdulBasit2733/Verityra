import { test, expect } from "@playwright/test"
test("student shell, scoped colors and navigation", async ({ page }) => {
  test.setTimeout(200000)
  const email = process.env.STUDENT_TEST_EMAIL!
  const password = process.env.STUDENT_TEST_PASSWORD!
  test.skip(!email || !password, "Requires a seeded student account")
  await page.goto("/signin", { waitUntil: "networkidle" })
  await expect(
    page.locator("[data-theme=future-scholar][data-page=account]")
  ).toHaveCount(1)
  await page.locator("[name=email]").fill(email)
  await page.locator("[name=password]").fill(password)
  await page.locator("button[type=submit]").click()
  await page.waitForURL(/student\/dashboard/, { timeout: 35000 })
  const outlet = page.locator("[data-student-outlet]")
  await expect(outlet).toHaveCount(1)
  await expect(page.locator("main")).toHaveCount(1)
  await expect(outlet.locator("h1")).toHaveCSS("color", "rgb(11, 38, 86)")
  for (const width of [
    320, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1536, 1920, 2560,
  ]) {
    await page.setViewportSize({ width, height: 900 })
    await expect
      .poll(() => outlet.evaluate((e) => e.clientWidth))
      .toBe(width - (width < 1024 ? 0 : width < 1440 ? 56 : 224))
    await expect
      .poll(() => outlet.evaluate((e) => e.scrollWidth - e.clientWidth))
      .toBeLessThanOrEqual(1)
  }
  await page.keyboard.press("Control+b")
  await expect.poll(() => outlet.evaluate((e) => e.clientWidth)).toBe(2504)
  expect(
    (await page.context().cookies()).some(
      (c) => c.name === "student_sidebar" && c.path === "/student"
    )
  ).toBe(true)
  await page.keyboard.press("Control+k")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await page.setViewportSize({ width: 375, height: 840 })
  await page.getByRole("button", { name: "More", exact: true }).click()
  await page.getByRole("dialog").getByRole("link", { name: "My tests" }).click()
  await expect(page).toHaveURL(/student\/tests/, { timeout: 30000 })
  await expect(page.getByRole("dialog")).toHaveCount(0)

  for (const route of [
    "tests",
    "evaluations",
    "purchases",
    "downloads",
    "profile",
  ]) {
    await test.step("Check mobile " + route, async () => {
      await page.goto("/student/" + route)
      await expect(outlet.locator("h1")).toBeVisible()
      await expect
        .poll(() => outlet.evaluate((e) => e.scrollWidth - e.clientWidth))
        .toBeLessThanOrEqual(1)
      if (route === "downloads") {
        await expect(outlet.getByLabel("Search downloads")).toBeVisible()
      }
    })
  }
  await page.getByRole("tab", { name: "Security" }).click()
  await page
    .getByRole("button", { name: "new password visibility", exact: true })
    .click()
  await expect(page.locator("#newPassword")).toHaveAttribute("type", "text")
  await expect(page.locator("#currentPassword")).toHaveAttribute(
    "type",
    "password"
  )
})
