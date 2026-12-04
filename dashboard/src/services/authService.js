import axios from "axios";

const API_URL = "https://cart-saver-autofill.onrender.com/api/auth";

// Register user
export const registerUser = async (userData) => {
  const response = await axios.post(
    `${API_URL}/register`,
    userData
  );

  return response.data;
};

// Login user
export const loginUser = async (credentials) => {
  const response = await axios.post(
    `${API_URL}/login`,
    credentials
  );

  if (response.data.success && response.data.token) {
    localStorage.setItem(
      "authToken",
      response.data.token
    );

    localStorage.setItem(
      "user",
      JSON.stringify(response.data.user)
    );
  }

  return response.data;
};

// Get current user
export const getCurrentUser = async () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  const response = await axios.get(
    `${API_URL}/me`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("user");
};