import { expect, test } from "@playwright/test"

test("hero cycles without moving practice links and supports manual reading", async ({
  page,
}) => {
  // Allow for a cold homepage load plus two real 5.5-second rotations.
  test.setTimeout(60_000)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/", { waitUntil: "domcontentloaded" })
  const hero = page.locator(".learn-hero")
  const heading = hero.getByRole("heading", { level: 1 })
  const practice = hero.getByRole("link", { name: "Start Practising" })
  const select = hero.locator("button[aria-pressed]")
  await expect(select).toHaveCount(3)
  await select.first().click()
  await page.evaluate(() => document.fonts.ready)
  const position = () =>
    practice.evaluate((el) => el.getBoundingClientRect().top + scrollY)
  const top = await position()
  await hero.getByRole("button", { name: "Play highlights" }).click()
  await expect(heading).toContainText("Mock tests.", { timeout: 7500 })
  await expect(hero.locator('p[aria-hidden="false"]')).toContainText(
    "timed paper"
  )
  expect(await position()).toBeCloseTo(top, 0)
  await expect(heading).toContainText("Your marks.", { timeout: 7500 })
  expect(await position()).toBeCloseTo(top, 0)
  await hero.getByRole("button", { name: "Pause highlights" }).click()
  await expect(
    hero.getByRole("button", { name: "Play highlights" })
  ).toBeVisible()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(
    hero.getByRole("button", { name: "Play highlights" })
  ).toHaveCount(0)
  await select.first().press("Enter")
  await expect(heading).toContainText("Big dreams.")
  await expect(heading).toHaveCSS("animation-name", "none")
  await expect(page.locator("#courses a")).toHaveCount(8)
})
