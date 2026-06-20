import React, { createContext, useReducer, useEffect, useContext } from "react";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

export interface CartState {
  items: CartItem[];
  discountCode: string;
  discountApplied: boolean;
  discountPercent: number; // e.g. 10 for 10%
  discountError: string;
  checkoutError: string;
  checkoutSuccess: boolean;
  isCartOpen: boolean;
  toasts: Toast[];
}

export type CartAction =
  | { type: "ADD_ITEM"; payload: { id: number; name: string; price: number; image?: string } }
  | { type: "REMOVE_ITEM"; payload: number }
  | { type: "UPDATE_QUANTITY"; payload: { id: number; quantity: number } }
  | { type: "APPLY_DISCOUNT_SUCCESS"; payload: { code: string; percent: number } }
  | { type: "APPLY_DISCOUNT_FAILURE"; payload: string }
  | { type: "CLEAR_DISCOUNT" }
  | { type: "CHECKOUT_SUCCESS" }
  | { type: "CHECKOUT_FAILURE"; payload: string }
  | { type: "SET_CART_OPEN"; payload: boolean }
  | { type: "RESET_CHECKOUT_STATUS" }
  | { type: "ADD_TOAST"; payload: { message: string; type: "success" | "error" | "info" } }
  | { type: "REMOVE_TOAST"; payload: string };

export const initialState: CartState = {
  items: [],
  discountCode: "",
  discountApplied: false,
  discountPercent: 0,
  discountError: "",
  checkoutError: "",
  checkoutSuccess: false,
  isCartOpen: false,
  toasts: [],
};

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItemIndex = state.items.findIndex(
        (item) => item.id === action.payload.id
      );
      let newItems;
      if (existingItemIndex > -1) {
        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...state.items, { ...action.payload, quantity: 1 }];
      }
      return {
        ...state,
        items: newItems,
        checkoutError: "",
        checkoutSuccess: false,
      };
    }
    case "REMOVE_ITEM": {
      const newItems = state.items.filter((item) => item.id !== action.payload);
      return {
        ...state,
        items: newItems,
        checkoutError: "",
        checkoutSuccess: false,
      };
    }
    case "UPDATE_QUANTITY": {
      const newItems = state.items
        .map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: Math.max(0, action.payload.quantity) }
            : item
        )
        .filter((item) => item.quantity > 0);
      return {
        ...state,
        items: newItems,
        checkoutError: "",
        checkoutSuccess: false,
      };
    }
    case "APPLY_DISCOUNT_SUCCESS": {
      return {
        ...state,
        discountCode: action.payload.code,
        discountApplied: true,
        discountPercent: action.payload.percent,
        discountError: "",
      };
    }
    case "APPLY_DISCOUNT_FAILURE": {
      return {
        ...state,
        discountError: action.payload,
        discountApplied: false,
        discountPercent: 0,
        discountCode: "",
      };
    }
    case "CLEAR_DISCOUNT": {
      return {
        ...state,
        discountCode: "",
        discountApplied: false,
        discountPercent: 0,
        discountError: "",
      };
    }
    case "CHECKOUT_SUCCESS": {
      return {
        ...state,
        items: [],
        checkoutSuccess: true,
        checkoutError: "",
      };
    }
    case "CHECKOUT_FAILURE": {
      return {
        ...state,
        checkoutError: action.payload,
        checkoutSuccess: false,
      };
    }
    case "SET_CART_OPEN": {
      return {
        ...state,
        isCartOpen: action.payload,
      };
    }
    case "RESET_CHECKOUT_STATUS": {
      return {
        ...state,
        checkoutError: "",
        checkoutSuccess: false,
      };
    }
    case "ADD_TOAST": {
      const newToast = {
        id: Math.random().toString(36).substring(2, 9),
        message: action.payload.message,
        type: action.payload.type,
      };
      return {
        ...state,
        toasts: [...state.toasts, newToast],
      };
    }
    case "REMOVE_TOAST": {
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload),
      };
    }
    default:
      return state;
  }
}

interface CartContextProps {
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  addToCart: (product: { id: number; name: string; price: number; image?: string }) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  applyDiscount: (code: string) => Promise<void>;
  checkout: () => void;
  setCartOpen: (isOpen: boolean) => void;
  resetCheckoutStatus: () => void;
  addToast: (message: string, type: "success" | "error" | "info") => void;
  removeToast: (id: string) => void;
}

const CartContext = createContext<CartContextProps | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const getInitialState = (): CartState => {
    try {
      const localData = localStorage.getItem("my-cart");
      if (localData) {
        const parsedItems = JSON.parse(localData);
        if (Array.isArray(parsedItems)) {
          return {
            ...initialState,
            items: parsedItems,
          };
        }
      }
    } catch (e) {
      console.error("Error reading localStorage", e);
    }
    return initialState;
  };

  const [state, dispatch] = useReducer(cartReducer, undefined, getInitialState);

  useEffect(() => {
    localStorage.setItem("my-cart", JSON.stringify(state.items));
  }, [state.items]);

  const addToast = (message: string, type: "success" | "error" | "info") => {
    dispatch({ type: "ADD_TOAST", payload: { message, type } });
  };

  const removeToast = (id: string) => {
    dispatch({ type: "REMOVE_TOAST", payload: id });
  };

  const addToCart = (product: { id: number; name: string; price: number; image?: string }) => {
    dispatch({ type: "ADD_ITEM", payload: product });
    addToast(`Added ${product.name} to cart!`, "success");
  };

  const removeFromCart = (id: number) => {
    const item = state.items.find((i) => i.id === id);
    dispatch({ type: "REMOVE_ITEM", payload: id });
    if (item) {
      addToast(`Removed ${item.name} from cart.`, "info");
    }
  };

  const updateQuantity = (id: number, quantity: number) => {
    const item = state.items.find((i) => i.id === id);
    dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity } });
    if (item && quantity === 0) {
      addToast(`Removed ${item.name} from cart.`, "info");
    }
  };

  const applyDiscount = async (code: string) => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (code === "SAVE10") {
      dispatch({ type: "APPLY_DISCOUNT_SUCCESS", payload: { code, percent: 10 } });
      addToast("Promo code SAVE10 applied! (10% off)", "success");
    } else {
      dispatch({ type: "APPLY_DISCOUNT_FAILURE", payload: "Invalid discount code" });
      addToast("Invalid discount code.", "error");
    }
  };

  const checkout = () => {
    if (state.items.length === 0) {
      dispatch({ type: "CHECKOUT_FAILURE", payload: "Cannot checkout with an empty cart" });
      addToast("Failed to checkout: Cart is empty", "error");
    } else {
      dispatch({ type: "CHECKOUT_SUCCESS" });
      addToast("Checkout successful! Thank you for your purchase.", "success");
    }
  };

  const setCartOpen = (isOpen: boolean) => {
    dispatch({ type: "SET_CART_OPEN", payload: isOpen });
  };

  const resetCheckoutStatus = () => {
    dispatch({ type: "RESET_CHECKOUT_STATUS" });
  };

  return (
    <CartContext.Provider
      value={{
        state,
        dispatch,
        addToCart,
        removeFromCart,
        updateQuantity,
        applyDiscount,
        checkout,
        setCartOpen,
        resetCheckoutStatus,
        addToast,
        removeToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
