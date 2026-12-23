import { test, expect } from "@playwright/test"

test("public navigation, framing and motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const header = page.locator("header").first()
  await expect(
    header.getByRole("link", { name: /Start Free Test/ })
  ).toHaveAttribute("href", "/tests?pricing=FREE")
  await expect(page.locator(".stroke-gold")).toHaveCSS("animation-name", "none")
  if (page.viewportSize()!.width >= 1280) {
    const courses = header.getByRole("button", { name: "Courses" })
    await courses.press("Enter")
    await expect(page.getByRole("menuitem").first()).toHaveAttribute(
      "href",
      /^\/tests\?/
    )
    await page.keyboard.press("Escape")
    await expect(courses).toBeFocused()
  }
  for (const route of ["/", "/tests", "/question-papers", "/leaderboard"]) {
    if (route !== "/") await page.goto(route)
    await expect(page.locator("main h1").first()).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const edge = await header.locator(":scope > div").first().boundingBox()
    const title = await page.locator("main h1").first().boundingBox()
    expect(Math.abs(edge!.x - title!.x), route).toBeLessThan(1.1)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth
      )
    ).toBeLessThanOrEqual(1)
  }
})
for (const role of ["STUDENT", "ADMIN"]) {
  test(role + " public account navigation", async ({ page }) => {
    await page.route("**/api/auth/session*", (r) =>
      r.fulfill({
        json: {
          user: {
            role,
            name: "Asha " + "Kumar".repeat(18),
            email: "student@example.test",
          },
          expires: "2099-01-01T00:00:00Z",
        },
      })
    )
    await page.goto("/")
    const admin = role === "ADMIN"
    await expect(
      page
        .locator("header")
        .getByRole("link", { name: admin ? "Admin panel" : "Dashboard" })
    ).toHaveAttribute("href", admin ? "/admin" : "/student/dashboard")
    const desktop = page.viewportSize()!.width >= 1280
    const trigger = page.getByRole("button", {
      name: desktop ? "Open account menu" : "Open menu",
    })
    await trigger.click()
    const panel = page.getByRole(desktop ? "menu" : "dialog")
    await expect(
      panel.getByText(admin ? "Admin profile" : "My profile", { exact: true })
    ).toHaveAttribute("href", admin ? "/admin/profile" : "/student/profile")
    await expect(panel.getByText("My tests", { exact: true })).toHaveCount(
      admin ? 0 : 1
    )
    await expect(panel.getByText("Sign out")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(trigger).toBeFocused()
    if (desktop && !admin) {
      await page.route("**/api/auth/csrf*", (route) =>
        route.fulfill({ json: { csrfToken: "fixture" } })
      )
      await page.route("**/api/auth/signout*", (route) => route.abort())
      await trigger.click()
      await panel.getByText("Sign out").click()
      await expect(
        page.getByText("Could not sign out. Please try again.")
      ).toBeVisible()
      await expect(trigger).toBeEnabled()
    }
  })
}

test("decorative motion and sticky navigation", async ({ page }) => {
  const desktop = page.viewportSize()!.width >= 1280
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  await expect(page.locator(".stroke-gold")).toHaveCSS(
    "animation-name",
    "public-draw"
  )
  for (const selector of [".steps", ".scoreboard"]) {
    const section = page.locator(selector)
    await section.scrollIntoViewIfNeeded()
    await expect(section).toHaveAttribute("data-played", "")
  }
  if (!desktop) await page.getByRole("button", { name: "Open menu" }).click()
  const nav = desktop
    ? page.getByRole("navigation", { name: "Main" })
    : page.getByRole("dialog")
  await nav.getByText("Contact", { exact: true }).click()
  await expect
    .poll(() =>
      page
        .locator("#contact")
        .evaluate((el) => Math.round(el.getBoundingClientRect().top))
    )
    .toBe(desktop ? 92 : 76)
  await expect(page.locator(".public-header")).toHaveAttribute(
    "data-scrolled",
    "true"
  )
})
