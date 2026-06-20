import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/products", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 1, name: "Wireless Headphones", price: 99.99 },
        { id: 2, name: "Mechanical Keyboard", price: 79.99 },
        { id: 3, name: "Gaming Mouse", price: 49.99 },
      ]),
    });
  });
});

test.describe("E2E Cart Flow", () => {
  test("increments the cart count in the header when adding a product", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("add-to-cart-btn-1").click();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
  });

  test("shows an empty state message after removing all items from the cart", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("add-to-cart-btn-1").click();
    await page.getByTestId("cart-open-btn").click();
    await expect(page.getByTestId("empty-cart-message")).not.toBeVisible();
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByTestId("empty-cart-message")).toHaveText("Your cart is empty");
  });

  test("updates the total price when applying a valid discount code", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("add-to-cart-btn-1").click();
    await page.getByTestId("cart-open-btn").click();
    await expect(page.getByTestId("cart-subtotal")).toHaveText("$99.99");
    await expect(page.getByTestId("cart-total")).toHaveText("$99.99");

    const promoInput = page.getByPlaceholder(/discount code/i);
    await promoInput.fill("SAVE10");
    await page.getByRole("button", { name: "Apply" }).click();

    await expect(page.getByText("Discount of 10% applied!")).toBeVisible();
    await expect(page.getByTestId("cart-total")).toHaveText("$89.99");
  });

  test("shows a validation error when attempting to check out with an empty cart", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("cart-open-btn").click();
    await page.getByTestId("checkout-btn").click();
    await expect(page.locator(".checkout-error")).toHaveText("Cannot checkout with an empty cart");
  });

  test("persists after refresh", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("add-to-cart-btn-1").click();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
    await page.reload();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
  });
});
