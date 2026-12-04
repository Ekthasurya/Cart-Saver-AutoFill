
import axios from "axios";

const API_URL = "https://cart-saver-autofill.onrender.com/api/analytics";

// Get authentication token
const getToken = () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  return token;
};

// Common API request
const analyticsRequest = async (endpoint) => {
  const token = getToken();

  const response = await axios.get(
    `${API_URL}${endpoint}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Get monthly spending
export const getMonthlySpending = async (year) => {
  return analyticsRequest(
    `/monthly-spending?year=${encodeURIComponent(year)}`
  );
};

// Get category spending
export const getCategorySpending = async (year) => {
  return analyticsRequest(
    `/category-spending?year=${encodeURIComponent(year)}`
  );
};
