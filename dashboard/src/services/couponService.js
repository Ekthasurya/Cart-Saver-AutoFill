
import axios from "axios";

const API_URL = "https://cart-saver-autofill.onrender.com/api/coupons";

// Get authentication token
const getToken = () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  return token;
};

// Common API request
const couponRequest = async (endpoint, options = {}) => {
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

// Apply coupon manually
export const applyCoupon = async (couponData) => {
  return couponRequest("/apply", {
    method: "POST",
    data: couponData,
  });
};

// Find the best coupon
export const getBestCoupon = async (subtotal, store = "all") => {
  return couponRequest(
    `/best?subtotal=${encodeURIComponent(subtotal)}&store=${encodeURIComponent(store)}`
  );
};

// Get smart cart recommendations
export const getCouponRecommendations = async () => {
  return couponRequest("/recommendations");
};
