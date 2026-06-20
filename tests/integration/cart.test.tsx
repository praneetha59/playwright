import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeAll, afterEach, afterAll, beforeEach } from "vitest";
import { server } from "../mocks/server";
import App from "../../src/App";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());

beforeEach(() => {
  localStorage.clear();
});

describe("Cart Integration Tests", () => {
  it("increments the cart count in the header when adding a product", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
    });

    const addButtons = await screen.findAllByRole("button", { name: /add to cart/i });
    expect(addButtons).toHaveLength(3);

    await user.click(addButtons[0]);

    const cartCount = screen.getByTestId("cart-count");
    expect(cartCount).toHaveTextContent("1");
  });

  it("shows an empty state message after removing all items from the cart", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
    });

    const addButtons = await screen.findAllByRole("button", { name: /add to cart/i });
    await user.click(addButtons[0]);

    const openCartBtn = screen.getByTestId("cart-open-btn");
    await user.click(openCartBtn);

    expect(screen.queryByTestId("empty-cart-message")).not.toBeInTheDocument();
    
    const removeBtn = screen.getByRole("button", { name: /remove/i });
    await user.click(removeBtn);

    expect(screen.getByTestId("empty-cart-message")).toHaveTextContent("Your cart is empty");
  });

  it("updates the total price when applying a valid discount code", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
    });

    const addButtons = await screen.findAllByRole("button", { name: /add to cart/i });
    await user.click(addButtons[0]);

    await user.click(screen.getByTestId("cart-open-btn"));

    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("$99.99");
    expect(screen.getByTestId("cart-total")).toHaveTextContent("$99.99");

    const promoInput = screen.getByPlaceholderText(/discount code/i);
    await user.type(promoInput, "SAVE10");
    
    const applyBtn = screen.getByRole("button", { name: /apply/i });
    await user.click(applyBtn);

    await screen.findByText(/discount of 10% applied/i);

    expect(screen.getByTestId("cart-total")).toHaveTextContent("$89.99");
  });

  it("shows a validation error when attempting to check out with an empty cart", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId("cart-open-btn"));

    const checkoutBtn = screen.getByTestId("checkout-btn");
    await user.click(checkoutBtn);

    const errorMsg = await screen.findByText("Cannot checkout with an empty cart");
    expect(errorMsg).toBeInTheDocument();
  });

  it("persists its contents after a page refresh (simulated re-render)", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
    });

    const addButtons = await screen.findAllByRole("button", { name: /add to cart/i });
    await user.click(addButtons[0]);

    expect(screen.getByTestId("cart-count")).toHaveTextContent("1");

    unmount();

    render(<App />);

    expect(screen.getByTestId("cart-count")).toHaveTextContent("1");
  });

  it("filters products by search query", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
    });

    const searchInput = screen.getByTestId("product-search");
    await user.type(searchInput, "keyboard");

    expect(screen.getByText("Mechanical Keyboard")).toBeInTheDocument();
    expect(screen.queryByText("Wireless Headphones")).not.toBeInTheDocument();
    expect(screen.queryByText("Gaming Mouse")).not.toBeInTheDocument();

    // Test no products match
    await user.clear(searchInput);
    await user.type(searchInput, "nonexistent");
    expect(screen.getByTestId("no-products-message")).toHaveTextContent('No products found matching "nonexistent"');
  });

  it("sorts products by price", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
    });

    const sortSelect = screen.getByTestId("product-sort");
    
    // Sort low to high
    await user.selectOptions(sortSelect, "price-low");
    let productTitles = screen.getAllByRole("heading", { level: 3 }).map(el => el.textContent);
    expect(productTitles).toEqual(["Gaming Mouse", "Mechanical Keyboard", "Wireless Headphones"]);

    // Sort high to low
    await user.selectOptions(sortSelect, "price-high");
    productTitles = screen.getAllByRole("heading", { level: 3 }).map(el => el.textContent);
    expect(productTitles).toEqual(["Wireless Headphones", "Mechanical Keyboard", "Gaming Mouse"]);
  });
});

