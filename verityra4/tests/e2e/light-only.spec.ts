import { test, expect } from "@playwright/test"

test("light appearance ignores saved themes, system changes and the old shortcut", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"))
  await page.emulateMedia({ colorScheme: "dark" })
  for (const path of ["/", "/signin", "/tests"]) {
    await page.goto(path)
    const root = page.locator("html")
    await expect(root).toHaveCSS("color-scheme", /^(only light|light only)$/)
    await expect(root).not.toHaveClass(/\bdark\b/)
    await page.emulateMedia({ colorScheme: "light" })
    await page.emulateMedia({ colorScheme: "dark" })
    await page.keyboard.press("d")
    await expect(root).toHaveCSS("color-scheme", /^(only light|light only)$/)
    await expect(
      page.getByRole("button", { name: /toggle theme/i })
    ).toHaveCount(0)
  }
})
