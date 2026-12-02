import { expect, test } from "@playwright/test";

if (!process.env.PLAYWRIGHT_DEFERRED_PROVIDER) {
  throw new Error("PLAYWRIGHT_DEFERRED_PROVIDER is required");
}

test("Back is guarded when the provider hydrates after the router", async ({
  page,
}) => {
  await page.goto("/page1");
  await expect(page.locator("html[data-provider-hydrated]")).toBeAttached();
  await page.getByRole("link", { name: "Page2" }).click();
  await expect(page.getByText("Current Page: 2")).toBeVisible();
  await page.getByRole("checkbox", { name: "Enable Navigation Guard" }).check();

  for (let attempt = 0; attempt < 2; attempt++) {
    const confirmation = page.waitForEvent("dialog");
    page.once("dialog", (dialog) => dialog.dismiss());
    await page.goBack();
    await confirmation;
    await expect(page).toHaveURL("/page2");
    await expect(page.getByText("Current Page: 2")).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: "Enable Navigation Guard" }),
    ).toBeChecked();
  }

  const confirmation = page.waitForEvent("dialog");
  page.once("dialog", (dialog) => dialog.accept());
  await page.goBack();
  await confirmation;
  await expect(page).toHaveURL("/page1");
  await expect(page.getByText("Current Page: 1")).toBeVisible();
});
