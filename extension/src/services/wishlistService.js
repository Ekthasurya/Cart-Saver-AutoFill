
const API_URL = "https://cart-saver-autofill.onrender.com/api/wishlist";

// Get authentication token
const getToken = async () => {
  const result = await chrome.storage.local.get("authToken");
  const authData = result.authToken;

  if (!authData) {
    throw new Error("Please log in to continue.");
  }

  return typeof authData === "string"
    ? authData
    : authData.token;
};

// Common API request
const wishlistRequest = async (endpoint, options = {}) => {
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
    throw new Error(data.message || "Wishlist request failed.");
  }

  return data;
};

// Get wishlist
export const getWishlist = async () => {
  return wishlistRequest("/");
};

// Add product to wishlist
export const addToWishlist = async (product) => {
  return wishlistRequest("/", {
    method: "POST",
    body: JSON.stringify(product),
  });
};

// Remove product from wishlist
export const removeFromWishlist = async (productId) => {
  return wishlistRequest(`/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
};

// Update target price
export const updateTargetPrice = async (
  productId,
  targetPrice
) => {
  return wishlistRequest(
    `/${encodeURIComponent(productId)}/target-price`,
    {
      method: "PATCH",
      body: JSON.stringify({ targetPrice }),
    }
  );
};
