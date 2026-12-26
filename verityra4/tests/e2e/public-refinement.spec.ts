import { expect, test } from "@playwright/test"

test("homepage discovery, keyboard access and validation", async ({ page }) => {
  await page.goto("/")
  const hero = page.locator(".learn-hero")
  await expect(
    hero.getByRole("link", { name: "Start Practising" })
  ).toHaveAttribute("href", "/tests?pricing=FREE")
  const boards = page.locator("#series").getByRole("tab", { name: "Boards" })
  await boards.click()
  await expect(boards).toHaveAttribute("aria-selected", "true")
  const question = page.locator("#faq [data-slot=accordion-trigger]").nth(1)
  await question.press("Enter")
  await expect(question).toHaveAttribute("aria-expanded", "true")
  await page.locator("#faculty article button").first().click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  const form = page.locator("form.callback")
  await expect(form.locator("input[name=mobile]")).toBeVisible()
  await form.locator("input[name=mobile]").fill("123")
  expect(
    await form.evaluate((el) => !(el as HTMLFormElement).checkValidity())
  ).toBeTruthy()
})
test("paper search, layout toggle and mobile filters", async ({ page }) => {
  await page.goto("/question-papers")
  if (page.viewportSize()!.width < 1024) {
    const filters = page.locator(".paper-filters")
    await filters.locator("summary").press("Enter")
    await expect(filters).toHaveAttribute("open", "")
    await filters.locator("summary").click()
  }
  const grid = page.getByRole("button", { name: "Grid", exact: true })
  await grid.click()
  await expect(grid).toHaveAttribute("aria-pressed", "true")
  const search = page.getByLabel("Search question papers")
  await search.fill("no-such-paper-29188")
  await expect(
    page.getByRole("status").filter({ hasText: "Showing 0" })
  ).toBeVisible()
  await page.getByLabel("Clear paper search").click()
  await expect(search).toHaveValue("")
})
test("catalogue search and missing route recovery", async ({ page }) => {
  await page.goto("/tests")
  await page
    .getByLabel("Search tests", { exact: true })
    .fill("no-such-test-29188")
  await expect(page.getByText("0 results", { exact: true })).toBeVisible()
  await page.goto("/missing-example")
  await expect(
    page.getByRole("heading", { name: "Page not found" })
  ).toBeVisible()
  await page.getByRole("link", { name: "Find free tests" }).click()
  await expect(page).toHaveURL(/tests\?pricing=FREE/)
})

test("keyboard entry and direct contact alternatives", async ({ page }) => {
  await page.goto("/")
  const skip = page.getByRole("link", { name: "Skip to content" })
  await page.keyboard.press("Tab")
  await expect(skip).toBeFocused()
  await skip.press("Enter")
  await expect(page.locator("#public-content")).toBeFocused()
  await expect(page.locator("#contact a[href^='mailto:']")).toBeVisible()
  await expect(page.locator("#contact a[href^='tel:']")).toBeVisible()
})
test("paper actions have a single interactive element", async ({ page }) => {
  await page.goto("/question-papers")
  for (const view of ["List", "Grid"]) {
    await page.getByRole("button", { name: view, exact: true }).click()
    await expect(page.locator("main a button,main button a")).toHaveCount(0)
    const download = page.locator("main a[download]").first()
    if (await download.count())
      await expect(download).toHaveAccessibleName(/^Download .+/)
  }
})

test("faculty cards open subject questions and restore focus", async ({
  page,
}) => {
  await page.goto("/")
  const faculty = page.locator("#faculty")
  await expect(
    faculty.getByText(/profiles are awaiting confirmation/)
  ).toBeVisible()
  for (const subject of [
    "Mathematics",
    "Physics",
    "Biology",
    "Chemistry",
    "English",
    "Geography",
    "History",
    "Computer Science",
  ]) {
    const card = faculty.getByRole("article").filter({ hasText: subject })
    const trigger = card.getByRole("button")
    await trigger.click()
    const dialog = page.getByRole("dialog", { name: subject + " faculty" })
    await expect(dialog).toBeVisible()
    const answer = dialog.locator("details p")
    await expect(answer).toBeHidden()
    await dialog.getByText("Show answer").click()
    await expect(answer).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  }
})

test("faculty carousel fills one row and resumes after hover", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const section = page.locator("#faculty")
  const grid = section.locator("#faculty-track")
  const position = () => grid.evaluate((el) => el.scrollLeft)
  await expect(grid.getByRole("article")).toHaveCount(8)
  await grid.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" })
  )
  expect(
    await grid.evaluate(
      (el) =>
        new Set(
          [...el.children].map((child) => (child as HTMLElement).offsetTop)
        ).size
    )
  ).toBe(1)
  expect(await grid.evaluate((el) => el.clientWidth)).toBe(
    await section.evaluate((el) => el.clientWidth)
  )
  await expect(section.locator(".faculty-controls button")).toHaveCount(2)
  if (page.viewportSize()!.width >= 1100) {
    await grid.hover()
    await page.waitForTimeout(6300)
    expect(await position()).toBe(0)
    await page.mouse.move(1, 1)
  }
  const step = await grid.evaluate(
    (el) =>
      (el.children[1] as HTMLElement).offsetLeft -
      (el.children[0] as HTMLElement).offsetLeft
  )
  await expect
    .poll(position, { timeout: 10000 })
    .toBeGreaterThanOrEqual(step - 1)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(grid).toHaveCSS("scroll-behavior", "auto")
  await section.getByRole("button", { name: "Previous faculty" }).click()
  await expect.poll(position).toBe(0)
  await section.getByRole("button", { name: "Next faculty" }).click()
  await expect.poll(position).toBeGreaterThan(0)
})
