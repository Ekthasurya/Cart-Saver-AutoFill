
import {
  getCloudCart,
  addProductToCloudCart,
} from "./cartApi.js";

const CART_KEY = "universalCart";
const CART_OWNER_KEY = "cartOwnerId";

// Synchronize local cart with MongoDB after login
export const syncCartAfterLogin = async (user) => {
  const userId = user.id || user._id;

  if (!userId) {
    throw new Error("Unable to identify the logged-in user.");
  }

  // Get existing local cart and its previous owner
  const result = await chrome.storage.local.get([
    CART_KEY,
    CART_OWNER_KEY,
  ]);

  const localCart = result[CART_KEY] || [];
  const previousOwner = result[CART_OWNER_KEY];

  // Fetch products from MongoDB
  let cloudCart = await getCloudCart();

  // Only migrate local products if the cart belongs
  // to this user or has never been associated with an account.
  if (!previousOwner || previousOwner === userId) {
    for (const product of localCart) {
      const alreadyExists = cloudCart.some(
        (item) => item.url === product.url
      );

      if (!alreadyExists) {
        try {
          cloudCart = await addProductToCloudCart(product);
        } catch (error) {
          // Handle a duplicate product safely
          if (error.message.includes("already in your cart")) {
            cloudCart = await getCloudCart();
          } else {
            throw error;
          }
        }
      }
    }
  }

  // Fetch the final cloud cart
  cloudCart = await getCloudCart();

  // Update local storage with cloud cart
  await chrome.storage.local.set({
    [CART_KEY]: cloudCart,
    [CART_OWNER_KEY]: userId,
  });

  return cloudCart;
};
