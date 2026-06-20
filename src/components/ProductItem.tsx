import React from "react";
import { useCart } from "../context/CartContext";

export interface Product {
  id: number;
  name: string;
  price: number;
  image?: string;
}

interface ProductItemProps {
  product: Product;
}

export const ProductItem: React.FC<ProductItemProps> = ({ product }) => {
  const { addToCart } = useCart();

  return (
    <div className="product-item">
      {product.image && (
        <div className="product-image-container">
          <img src={product.image} alt={product.name} className="product-image" />
        </div>
      )}
      <h3>{product.name}</h3>
      <p className="price">${product.price.toFixed(2)}</p>
      <button
        onClick={() => addToCart(product)}
        data-testid={`add-to-cart-btn-${product.id}`}
      >
        Add to Cart
      </button>
    </div>
  );
};
