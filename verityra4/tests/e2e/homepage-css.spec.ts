import { expect, test } from "@playwright/test"

test.use({ javaScriptEnabled: false })

test("homepage arrives with its responsive layout before hydration", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1286, height: 900 })
  await page.goto("/", { waitUntil: "domcontentloaded" })
  const hero = page.locator(".learn-hero")
  await expect(page.locator("main")).toHaveAttribute("data-page", "home")
  await expect(hero).toHaveCSS("display", "grid")
  await expect(hero.locator("h1 span")).toHaveCSS("display", "block")
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(hero).toHaveCSS("display", "flex")
  await expect(hero).toHaveCSS("flex-direction", "column")
  expect(
    await page.locator("body").evaluate((body) => body.scrollWidth)
  ).toBeLessThanOrEqual(390)
})
