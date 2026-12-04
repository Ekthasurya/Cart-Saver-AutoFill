
const API_URL = "https://cart-saver-autofill.onrender.com/api/cart";

// Get authentication token
const getToken = async () => {
  const result = await chrome.storage.local.get("authToken");

  if (!result.authToken) {
    throw new Error("Please log in to continue.");
  }

  return result.authToken;
};

// Common API request function
const cartRequest = async (endpoint, options = {}) => {
  const token = await getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Cart request failed.");
  }

  return data;
};

// Get cloud cart
export const getCloudCart = async () => {
  const data = await cartRequest("");

  return data.cart;
};

// Add product to cloud cart
export const addProductToCloudCart = async (product) => {
  const data = await cartRequest("/add", {
    method: "POST",
    body: JSON.stringify(product),
  });

  return data.cart;
};

// Remove product from cloud cart
export const removeProductFromCloudCart = async (productId) => {
  const data = await cartRequest(`/${productId}`, {
    method: "DELETE",
  });

  return data.cart;
};

// Update cloud cart quantity
export const updateCloudCartQuantity = async (
  productId,
  quantity
) => {
  const data = await cartRequest(`/${productId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });

  return data.cart;
};

// Clear cloud cart
export const clearCloudCart = async () => {
  const data = await cartRequest("", {
    method: "DELETE",
  });

  return data.cart;
};
