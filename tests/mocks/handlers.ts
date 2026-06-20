import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("/api/products", () => {
    return HttpResponse.json([
      { id: 1, name: "Wireless Headphones", price: 99.99 },
      { id: 2, name: "Mechanical Keyboard", price: 79.99 },
      { id: 3, name: "Gaming Mouse", price: 49.99 },
    ]);
  }),
];
