
const API_URL = "https://cart-saver-autofill.onrender.com/api/coupons";

const getToken = async () => {
  const result = await chrome.storage.local.get("authToken");

  if (!result.authToken) {
    throw new Error("Please log in to continue.");
  }

  return typeof result.authToken === "string"
    ? result.authToken
    : result.authToken.token;
};

// Apply coupon
export const validateCoupon = async (
  code,
  subtotal,
  store = "all"
) => {
  try {
    const token = await getToken();

    const response = await fetch(`${API_URL}/apply`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        code,
        subtotal: Number(subtotal),
        store: store.toLowerCase(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Unable to apply coupon.",
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: error.message || "Something went wrong.",
    };
  }
};

// Find the best eligible coupon
export const getBestCoupon = async (
  subtotal,
  store = "all"
) => {
  try {
    const token = await getToken();

    const params = new URLSearchParams({
      subtotal: Number(subtotal),
      store: store.toLowerCase(),
    });

    const response = await fetch(
      `${API_URL}/best?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Unable to find the best coupon.",
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: error.message || "Something went wrong.",
    };
  }
};

// Get smart coupon recommendations from saved cart
export const getCartCouponRecommendations = async () => {
  try {
    const token = await getToken();

    const response = await fetch(
      `${API_URL}/recommendations`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch coupon recommendations."
      );
    }

    return data;
  } catch (error) {
    console.error("Coupon recommendations error:", error);

    return {
      success: false,
      message: error.message || "Something went wrong.",
    };
  }
};
