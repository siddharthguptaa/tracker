import { test, expect } from "@playwright/test";
import { seeded, openTab } from "./helpers";

// The Back button and back gesture (real history traversal via page.goBack), and the Settings gear on each main tab.
const navOn = (page: any) => page.locator("nav button.on, nav button[aria-current]").first();

test.describe("back button", () => {
  test("a sheet opened by a tap closes on Back and the app stays open", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await page.click("#fab");
    await expect(page.locator(".sheet")).toBeVisible();
    await page.goBack();
    await expect(page.locator(".sheet")).toHaveCount(0);
    await expect(navOn(page)).toContainText("Home");
    await ctx.close();
  });

  test("on Home, Back after closing a sheet shows the exit hint", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await page.click("#fab");
    await page.keyboard.press("Escape");
    await expect(page.locator(".sheet")).toHaveCount(0);
    await page.goBack();
    await expect(page.getByText("Press back again to exit")).toBeVisible();
    await expect(navOn(page)).toContainText("Home");
    await ctx.close();
  });

  test("Back from Goals goes to Home", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await openTab(page, "Goals");
    await page.goBack();
    await expect(navOn(page)).toContainText("Home");
    await ctx.close();
  });

  test("a screen restored at launch: the first Back goes to Home instead of leaving the app", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await openTab(page, "Goals");
    await page.waitForTimeout(500); // the last tab is saved shortly after it changes
    const fresh = await ctx.newPage(); // a cold start: nothing has been tapped yet
    await fresh.goto("/");
    await fresh.waitForSelector("#app h1, #app .hh");
    await expect(navOn(fresh)).toContainText("Goals");
    await fresh.goBack();
    await expect(navOn(fresh)).toContainText("Home");
    await ctx.close();
  });

  test("a home-screen shortcut that opens a sheet: the first Back closes that sheet", async ({ browser }) => {
    const { ctx } = await seeded(browser, 390, 844);
    const launch = await ctx.newPage();
    await launch.goto("/?add=todo");
    await expect(launch.locator(".sheet")).toBeVisible();
    await launch.goBack();
    await expect(launch.locator(".sheet")).toHaveCount(0);
    await expect(navOn(launch)).toContainText("To-do");
    await ctx.close();
  });

  test("the assistant chat closes on Back", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await page.click("button[aria-label='Ask the assistant']");
    await expect(page.locator("#ch_in")).toBeVisible();
    await page.goBack();
    await expect(page.locator("#ch_in")).toHaveCount(0);
    await ctx.close();
  });
});

test.describe("settings gear on each tab", () => {
  test("every main tab shows the Settings gear", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    for (const name of ["Home", "Goals", "To-do", "Money", "Vault"]) {
      await openTab(page, name);
      await expect(page.locator(".gearbtn"), `gear on ${name}`).toHaveCount(1);
    }
    await ctx.close();
  });

  test("Home's gear opens Settings, and Back returns to Home", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await page.click("[aria-label='Settings']");
    await expect(page.locator(".backbar")).toBeVisible();
    await expect(page.locator(".gearbtn")).toHaveCount(0);
    await page.goBack();
    await expect(navOn(page)).toContainText("Home");
    await ctx.close();
  });

  test("Goals' gear opens Settings, and Back returns to Goals", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await openTab(page, "Goals");
    await page.click("[aria-label='Settings']");
    await expect(page.locator(".backbar")).toBeVisible();
    await page.goBack();
    await expect(navOn(page)).toContainText("Goals");
    await ctx.close();
  });

  test("the ‹ Back button in Settings also returns to the tab it came from", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await openTab(page, "Goals");
    await page.click("[aria-label='Settings']");
    await page.click(".backbar button");
    await expect(navOn(page)).toContainText("Goals");
    await ctx.close();
  });

  test("Money's gear opens Money's own settings, and Back closes them", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await openTab(page, "Money");
    await page.click("[aria-label='Settings']");
    const frame = page.frameLocator("#tallyframe");
    await expect(frame.locator(".layer")).toHaveCount(1);
    await page.goBack();
    await expect(frame.locator(".layer")).toHaveCount(0);
    await expect(navOn(page)).toContainText("Money");
    await ctx.close();
  });

  test("Vault's gear opens Vault settings, and Back closes them", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await openTab(page, "Vault");
    await page.click("[aria-label='Settings']");
    await expect(page.locator(".sheet")).toBeVisible();
    await page.goBack();
    await expect(page.locator(".sheet")).toHaveCount(0);
    await expect(navOn(page)).toContainText("Vault");
    await ctx.close();
  });

  test("To-do's gear opens To-do settings, and Back closes them", async ({ browser }) => {
    const { ctx, page } = await seeded(browser, 390, 844);
    await openTab(page, "To-do");
    await page.click("[aria-label='Settings']");
    await expect(page.locator(".sheet")).toBeVisible();
    await page.goBack();
    await expect(page.locator(".sheet")).toHaveCount(0);
    await expect(navOn(page)).toContainText("To-do");
    await ctx.close();
  });
});
