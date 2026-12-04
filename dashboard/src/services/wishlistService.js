
import axios from "axios";

const API_URL = "https://cart-saver-autofill.onrender.com/api/wishlist";

// Get authentication token
const getToken = () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  return token;
};

// Common API request
const wishlistRequest = async (endpoint, options = {}) => {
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

// Get wishlist
export const getWishlist = async () => {
  return wishlistRequest("/");
};

// Add product
export const addWishlistProduct = async (productData) => {
  return wishlistRequest("/", {
    method: "POST",
    data: productData,
  });
};

// Remove product
export const removeWishlistProduct = async (productId) => {
  return wishlistRequest(`/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
};

// Update target price
export const updateWishlistTargetPrice = async (
  productId,
  targetPrice
) => {
  return wishlistRequest(
    `/${encodeURIComponent(productId)}/target-price`,
    {
      method: "PATCH",
      data: { targetPrice },
    }
  );
};
