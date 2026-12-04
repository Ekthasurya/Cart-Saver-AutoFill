import axios from "axios";

const API_URL = "https://cart-saver-autofill.onrender.com/api/cart";

// Get authentication token
const getToken = () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  return token;
};

// Common API request
const cartRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await axios({
    url: `${API_URL}${endpoint}`,
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  return response.data;
};

// Get user's cart
export const getCart = async () => {
  return cartRequest("/");
};

// Remove product
export const removeCartProduct = async (productId) => {
  return cartRequest(`/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
};

// Update product quantity
export const updateCartProductQuantity = async (
  productId,
  quantity
) => {
  return cartRequest(`/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    data: { quantity },
  });
};

// Clear entire cart
export const clearCart = async () => {
  return cartRequest("/", {
    method: "DELETE",
  });
};