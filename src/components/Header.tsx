import React from "react";
import { useCart } from "../context/CartContext";

export const Header: React.FC = () => {
  const { state, setCartOpen } = useCart();
  const totalCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="app-header">
      <h1>GearStore</h1>
      <button
        className="cart-toggle-btn"
        onClick={() => setCartOpen(!state.isCartOpen)}
        data-testid="cart-open-btn"
      >
        <div className="cart-icon-wrapper">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
        </div>
        <span>Cart</span>
        <span className="cart-badge" data-testid="cart-count">
          {totalCount}
        </span>
      </button>
    </header>
  );
};
