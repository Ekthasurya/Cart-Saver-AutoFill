
import axios from "axios";

const API_URL = "https://cart-saver-autofill.onrender.com/api/savings";

// Get authentication token
const getToken = () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  return token;
};

// Common savings request
const savingsRequest = async (endpoint, options = {}) => {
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

// Get savings history and total savings
export const getSavings = async () => {
  return savingsRequest("/");
};

// Record new savings
export const createSavings = async (savingsData) => {
  return savingsRequest("/", {
    method: "POST",
    data: savingsData,
  });
};

// Delete a savings record
export const deleteSavings = async (savingsId) => {
  return savingsRequest(`/${encodeURIComponent(savingsId)}`, {
    method: "DELETE",
  });
};
