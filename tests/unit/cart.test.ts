import { describe, it, expect } from "vitest";
import { cartReducer, initialState, CartState } from "../../src/context/CartContext";

describe("Cart Reducer - Unit Tests", () => {
  it("increments the cart count when adding a product", () => {
    const product = { id: 1, name: "Wireless Headphones", price: 99.99 };
    const action = { type: "ADD_ITEM" as const, payload: product };
    const nextState = cartReducer(initialState, action);

    expect(nextState.items).toHaveLength(1);
    expect(nextState.items[0]).toEqual({
      id: 1,
      name: "Wireless Headphones",
      price: 99.99,
      quantity: 1,
    });
  });

  it("supports removing items to show an empty state message", () => {
    const stateWithItems: CartState = {
      ...initialState,
      items: [
        { id: 1, name: "Wireless Headphones", price: 99.99, quantity: 2 },
        { id: 2, name: "Mechanical Keyboard", price: 79.99, quantity: 1 },
      ],
    };

    let state = cartReducer(stateWithItems, { type: "REMOVE_ITEM", payload: 1 });
    expect(state.items).toHaveLength(1);

    state = cartReducer(state, { type: "REMOVE_ITEM", payload: 2 });
    expect(state.items).toHaveLength(0);
  });

  it("applies a valid discount code to update total price", () => {
    const action = {
      type: "APPLY_DISCOUNT_SUCCESS" as const,
      payload: { code: "SAVE10", percent: 10 },
    };
    const nextState = cartReducer(initialState, action);

    expect(nextState.discountCode).toBe("SAVE10");
    expect(nextState.discountApplied).toBe(true);
    expect(nextState.discountPercent).toBe(10);
  });

  it("shows validation error on checkout with empty cart", () => {
    const action = {
      type: "CHECKOUT_FAILURE" as const,
      payload: "Cannot checkout with an empty cart",
    };
    const nextState = cartReducer(initialState, action);

    expect(nextState.checkoutError).toBe("Cannot checkout with an empty cart");
    expect(nextState.checkoutSuccess).toBe(false);
  });
});
