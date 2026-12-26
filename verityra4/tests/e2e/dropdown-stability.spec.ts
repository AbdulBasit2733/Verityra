import { expect, test } from "@playwright/test"

// Chromium's default headless configuration hides the scrollbar that causes this regression.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } })

test("admissions dropdowns preserve the page and return focus", async ({
  page,
  browserName,
}) => {
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const contact = page.locator("#contact")
  const dimensions = () =>
    page.evaluate(() => {
      const root = document.documentElement
      return {
        width: root.clientWidth,
        scrollY: window.scrollY,
        overflow: [root, document.body].map(
          (el) => getComputedStyle(el).overflowY
        ),
        boxes: [
          "header img",
          "#admissions-title",
          ".callback",
          ".callback [name=mobile]",
        ].map((selector) => {
          const { x, y, width, height } = document
            .querySelector(selector)!
            .getBoundingClientRect()
          return [x, y, width, height]
        }),
        controls: Array.from(
          document.querySelectorAll("#contact [role=combobox]"),
          (el) => el.getBoundingClientRect().toJSON()
        ),
      }
    })
  if (browserName === "chromium") {
    expect(
      await page.evaluate(
        () => innerWidth - document.documentElement.clientWidth
      )
    ).toBeGreaterThan(0)
  }
  for (const [name, option] of [
    ["Class", "Class 10"],
    ["Target examination", "Boards"],
  ]) {
    const trigger = contact.getByRole("combobox", { name, exact: true })
    await trigger.evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" })
    )
    await expect(page.locator(".public-header")).toHaveAttribute(
      "data-scrolled",
      "true"
    )
    await page
      .locator("header img")
      .first()
      .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
    const before = await dimensions()
    await trigger.click()
    await expect(
      page.getByRole("option", { name: option, exact: true })
    ).toBeVisible()
    expect(await dimensions()).toEqual(before)
    await page.keyboard.press("Escape")
    await expect(trigger).toBeFocused()
    await expect(
      page.locator('[data-slot="select-content"][data-open]')
    ).toHaveCount(0)
    expect(await dimensions()).toEqual(before)
    if (browserName === "chromium") {
      await trigger.press("Enter")
      await expect(page.getByRole("listbox")).toBeVisible()
      await page.keyboard.press("Home")
      await page.keyboard.press("Enter")
      await expect(trigger).toContainText(
        name === "Class" ? "Class 8" : "School"
      )
      await expect(
        page.locator('[data-slot="select-content"][data-open]')
      ).toHaveCount(0)
      await trigger.click()
      await expect(page.getByRole("listbox")).toBeVisible()
      await page.mouse.click(12, 240)
      await expect(
        page.locator('[data-slot="select-content"][data-open]')
      ).toHaveCount(0)
      expect(await dimensions()).toEqual(before)
    }
    await trigger.click()
    // Wait for the popup zoom to finish before Playwright tries to center a moving target.
    const choice = page.getByRole("option", { name: option, exact: true })
    await expect(choice).toBeVisible()
    await page
      .locator('[data-slot="select-content"][data-open]')
      .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
    const rect = await choice.boundingBox()
    if (!rect) throw new Error("No visible option")
    await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2)
    await expect(trigger).toContainText(option)
    await expect(
      page.locator('[data-slot="select-content"][data-open]')
    ).toHaveCount(0)
    expect(await dimensions()).toEqual(before)
  }
})
