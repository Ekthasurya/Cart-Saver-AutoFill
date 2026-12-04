
import {
  addProductToCloudCart,
  removeProductFromCloudCart,
  updateCloudCartQuantity,
  clearCloudCart,
} from "./cartApi.js";

const CART_KEY = "universalCart";

// Get cart items
export const getCart = async () => {
  const result = await chrome.storage.local.get(CART_KEY);

  return result[CART_KEY] || [];
};

// Save a product
export const saveProductToCart = async (product) => {
  const cart = await getCart();

  const existingProduct = cart.find(
    (item) => item.url === product.url
  );

  if (existingProduct) {
    throw new Error("This product is already in your cart.");
  }

  const newProduct = {
    ...product,
    id: crypto.randomUUID(),
    quantity: 1,
    savedAt: new Date().toISOString(),
  };

  // Save product to cloud cart
  await addProductToCloudCart(newProduct);

  // Save product to local cart
  const updatedCart = [...cart, newProduct];

  await chrome.storage.local.set({
    [CART_KEY]: updatedCart,
  });

  return updatedCart;
};


// Remove a single product
export const removeProductFromCart = async (productId) => {
  const cart = await getCart();

  // Remove product from cloud cart
  await removeProductFromCloudCart(productId);

  // Remove product from local cart
  const updatedCart = cart.filter(
    (item) => item.id !== productId
  );

  await chrome.storage.local.set({
    [CART_KEY]: updatedCart,
  });

  return updatedCart;
};



// Clear all products
export const clearCart = async () => {
  // Clear products from cloud cart
  await clearCloudCart();

  // Clear products from local cart
  await chrome.storage.local.set({
    [CART_KEY]: [],
  });

  return [];
};



// Update product quantity
export const updateProductQuantity = async (
  productId,
  quantity
) => {
  const cart = await getCart();

  const updatedQuantity = Math.max(
    1,
    Math.floor(Number(quantity) || 1)
  );

  // Update quantity in cloud cart
  await updateCloudCartQuantity(
    productId,
    updatedQuantity
  );

  // Update quantity in local cart
  const updatedCart = cart.map((item) =>
    item.id === productId
      ? { ...item, quantity: updatedQuantity }
      : item
  );

  await chrome.storage.local.set({
    [CART_KEY]: updatedCart,
  });

  return updatedCart;
};

