import { expect, test } from "@playwright/test"

test("home motion runs once and follows live motion preferences", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth")
  await expect(page.locator(".learn-copy h1")).toHaveCSS(
    "animation-duration",
    "0.36s"
  )
  for (const selector of [".steps", ".scoreboard", "#about", "#results"]) {
    const section = page.locator(selector)
    await section.evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" })
    )
    await expect(section).toHaveAttribute("data-played", "")
  }
  const results = page.locator("#results")
  await expect(results.locator(".results-cup")).toHaveCSS(
    "animation-name",
    "results-lift"
  )
  await expect(
    results.getByRole("link", { name: "View leaderboard" })
  ).toHaveAttribute("href", "/leaderboard")
  await expect(results.getByRole("listitem")).toHaveCount(4)
  await expect(results.getByText("Figures awaiting verification")).toBeVisible()
  await expect(page.locator("#about > img")).toHaveCSS(
    "animation-name",
    "settle"
  )
  const bars = page.locator(".subject-fill").first()
  await expect(bars).toHaveCSS("animation-duration", "0.6s")
  await bars.evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished))
  )
  await bars.evaluate((el) => el.scrollIntoView({ behavior: "instant" }))
  expect(await bars.evaluate((el) => el.getAnimations().length)).toBe(0)
  const faq = page.locator("#faq [data-slot=accordion-trigger]").nth(1)
  await faq.click()
  await expect(faq).toHaveAttribute("aria-expanded", "true")
  await expect(
    page.locator("#faq [data-slot=accordion-content]:visible").last()
  ).toHaveCSS("transition-property", /height/)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto")
  for (const selector of [
    ".learn-copy h1",
    "#about > img",
    ".subject-fill",
    ".results-cup",
    ".results-sparks",
    ".steps li",
    ".practice-art img",
    ".practice-arrow",
    ".practice-index",
    ".practice-emphasis svg",
  ]) {
    await expect(page.locator(selector).first()).toHaveCSS(
      "animation-name",
      "none"
    )
  }
})

test("practice steps draw once in reading order", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const list = page.locator("#how-it-works ol")
  await list.evaluate((el) =>
    el.scrollIntoView({ behavior: "instant", block: "center" })
  )
  await expect(list).toHaveAttribute("data-played", "")
  const images = list.locator("img")
  await expect(images.first()).toHaveCSS("animation-name", "practice-land")
  expect(
    await images.evaluateAll((items) =>
      items.map((item) => getComputedStyle(item).animationDelay)
    )
  ).toEqual(["0s", "0.3s", "0.6s", "0.9s"])
  await expect(list.locator(".practice-arrow:visible")).toHaveCount(
    page.viewportSize()!.width >= 1024 ? 3 : 2
  )
  await list.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished))
  )
  await page
    .locator("#contact")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }))
  await list.evaluate((el) =>
    el.scrollIntoView({ behavior: "instant", block: "center" })
  )
  expect(
    await list.evaluate((el) => el.getAnimations({ subtree: true }).length)
  ).toBe(0)
})

test("sign-in keeps controls accessible with and without motion", async ({
  page,
}) => {
  await page.goto("/signin")
  const email = page.locator("input[name=email]")
  await email.focus()
  await expect(email).toBeFocused()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(email).toBeFocused()
  await expect(page.locator("button[type=submit]")).toBeVisible()
})
