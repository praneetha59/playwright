import React, { useEffect } from "react";
import { useCart } from "../context/CartContext";
import type { Toast } from "../context/CartContext";

const ToastAlert: React.FC<{ toast: Toast }> = ({ toast }) => {
  const { removeToast } = useCart();

  useEffect(() => {
    const timer = setTimeout(() => {
      removeToast(toast.id);
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast.id, removeToast]);

  return (
    <div className={`toast-alert toast-${toast.type}`} onClick={() => removeToast(toast.id)}>
      <div className="toast-icon">
        {toast.type === "success" && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        )}
        {toast.type === "error" && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        )}
        {toast.type === "info" && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
        )}
      </div>
      <div className="toast-message">{toast.message}</div>
      <button className="toast-close-btn" aria-label="Close notification">
        &times;
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { state } = useCart();

  return (
    <div className="toast-container">
      {state.toasts.map((toast) => (
        <ToastAlert key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
