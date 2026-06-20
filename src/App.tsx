import React from "react";
import { CartProvider } from "./context/CartContext";
import { Header } from "./components/Header";
import { ProductList } from "./components/ProductList";
import { Cart } from "./components/Cart";
import { ToastContainer } from "./components/ToastContainer";
import "./App.css";

export const App: React.FC = () => {
  return (
    <CartProvider>
      <div className="app-container">
        <Header />
        <main className="app-main">
          <ProductList />
          <Cart />
        </main>
        <ToastContainer />
      </div>
    </CartProvider>
  );
};

export default App;
