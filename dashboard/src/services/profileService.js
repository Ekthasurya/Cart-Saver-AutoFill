import axios from "axios";

const API_URL = "https://cart-saver-autofill.onrender.com/api/auth";

// Get authentication token
const getToken = () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  return token;
};

// Get saved profile
export const getAutofillProfile = async () => {
  const token = getToken();

  const response = await axios.get(`${API_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Update profile
export const updateAutofillProfile = async (profileData) => {
  const token = getToken();

  const response = await axios.put(
    `${API_URL}/autofill-profile`,
    profileData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};