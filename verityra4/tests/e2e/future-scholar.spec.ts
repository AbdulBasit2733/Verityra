import { test, expect } from "@playwright/test"

test.describe("Public exam discovery", () => {
  test.setTimeout(90000)
  test("free tests, search, history and reset", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("link", { name: "Start Practising" }).first().click()
    await expect(page).toHaveURL(/tests\?pricing=FREE/, { timeout: 20000 })
    const search = page.getByRole("searchbox", { name: "Search tests" })
    await search.fill("xyz-no-match-000")
    await expect(
      page.getByRole("heading", { name: "No matching tests" })
    ).toBeVisible()
    await page.getByRole("button", { name: "Reset filters" }).click()
    await expect(page).toHaveURL(/\/tests$/)
    await page.goBack()
    await expect(search).toHaveValue("xyz-no-match-000")
    await page.reload()
    await expect(search).toHaveValue("xyz-no-match-000")
  })
  test("category selection and mobile filters", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("link", { name: "Class 10", exact: true }).click()
    await expect(page).toHaveURL(/standard=10/, { timeout: 20000 })
    await page.setViewportSize({ width: 375, height: 812 })
    await page.getByRole("button", { name: "Filters (1)" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByRole("combobox", { name: "price" }).click()
    await page.getByRole("option", { name: "Free", exact: true }).click()
    await expect(page).not.toHaveURL(/pricing=FREE/)
    await dialog.getByRole("button", { name: /Apply filters/ }).click()
    await expect(page).toHaveURL(/pricing=FREE/)
  })
  test("homepage interactions", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("tab", { name: "NEET" }).click()
    await expect(page.getByRole("tab", { name: "NEET" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
    await page
      .getByRole("button", { name: "Can I try a free mock test?" })
      .click()
    await expect(page.getByText(/Availability varies/)).toBeVisible()
    const community = page.locator("#community")
    const stories = community.getByRole("article")
    await expect(stories).toHaveCount(3)
    await expect(stories.first()).toContainText("The missing minus sign")
    const faqTop = () =>
      page
        .locator("#faq")
        .evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
    await page
      .locator("#faq")
      .evaluate((el) =>
        Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished))
      )
    const before = await faqTop()
    await page.getByRole("tab", { name: "Parents" }).click()
    await expect(stories).toHaveCount(3)
    await expect(stories.first()).toContainText("One page of mistakes")
    expect(await faqTop()).toBeCloseTo(before, 0)
    await page
      .getByRole("tabpanel", { name: "Parents" })
      .getByRole("link", { name: /Share your story/ })
      .click()
    await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue(
      /Parent story/
    )
    await page
      .locator("form")
      .getByRole("combobox", { name: "Class", exact: true })
      .click()
    await page.getByRole("option", { name: "Class 10" }).click()
    await page.getByRole("combobox", { name: "Target examination" }).click()
    await page.getByRole("option", { name: "Boards" }).click()
    await expect(page.locator('input[name="standard"]')).toHaveValue("Class 10")
    await page.getByRole("button", { name: /Request a callback/ }).click()
    await expect(page.locator('input[name="name"]')).toBeFocused()
  })
  test("paper search survives reload and detail round trip", async ({
    page,
  }) => {
    await page.goto("/question-papers?view=grid")
    const search = page.getByPlaceholder("Search papers or subjects")
    await search.fill("xyz-missing-paper")
    await expect(page).toHaveURL(/q=xyz-missing-paper/)
    await page.reload()
    await expect(search).toHaveValue("xyz-missing-paper")
    await search.clear()
    await page.locator('main a[href^="/question-papers/"]').first().click()
    await page.locator('main a[href^="/question-papers?"]').first().click()
    await expect(page).toHaveURL(/question-papers\?view=grid/)
  })
  test("responsive public routes and account controls", async ({ page }) => {
    for (const path of [
      "/",
      "/tests",
      "/question-papers",
      "/leaderboard",
      "/forgot-password",
      "/reset-password",
      "/verify-email",
      "/unauthorized",
      "/suspended",
      "/signup",
      "/signin",
    ]) {
      const response = await page.goto(path)
      expect(response?.ok(), path).toBeTruthy()
      await expect(
        page.locator('script[src*="checkout.razorpay.com"]')
      ).toHaveCount(0)
      if (path === "/reset-password") {
        await page.getByRole("button", { name: "Show password" }).click()
        await expect(page.locator("#password")).toHaveAttribute("type", "text")
        await page.getByRole("button", { name: "Hide password" }).click()
      }
      await expect(page.locator('[data-theme="future-scholar"]')).toBeVisible()
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        ),
        path
      ).toBeTruthy()
      if (path === "/tests" || path === "/question-papers") {
        const detail = page.locator('main a[href^="' + path + '/"]').first()
        await expect(detail).toBeVisible({ timeout: 20000 })
        await detail.click()
        await expect(page).toHaveURL(new RegExp(path + "/.+"), {
          timeout: 20000,
        })
        await expect(page.locator("main h1")).toBeVisible({ timeout: 20000 })
      }
    }
    await page.getByRole("button", { name: "Show password" }).click()
    await expect(page.locator('input[name="password"]')).toHaveAttribute(
      "type",
      "text"
    )
  })
})
