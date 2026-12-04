
import Cart from "../models/Cart.js";

// Get logged-in user's cart
export const getUserCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    return res.status(200).json({
      success: true,
      cart: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart.",
    });
  }
};

// Add product to cart
export const addProductToCart = async (req, res) => {
  try {
    const product = req.body;

    if (
      !product.id ||
      !product.title ||
      !product.url ||
      !product.store
    ) {
      return res.status(400).json({
        success: false,
        message: "Required product details are missing.",
      });
    }

    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [],
      });
    }

    const existingProduct = cart.items.find(
      (item) => item.url === product.url
    );

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "This product is already in your cart.",
      });
    }

    cart.items.push({
      id: product.id,
      title: product.title,
      price: product.price || "",
      image: product.image || "",
      url: product.url,
      store: product.store,
      quantity: Math.max(1, Number(product.quantity) || 1),
      savedAt: product.savedAt || new Date(),
    });

    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Product added to cloud cart.",
      cart: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart.",
    });
  }
};

// Remove product from cart
export const removeProductFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const existingProduct = cart.items.find(
      (item) => item.id === productId
    );

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart.",
      });
    }

    cart.items = cart.items.filter(
      (item) => item.id !== productId
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart.",
      cart: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove product.",
    });
  }
};

// Update product quantity
export const updateCartQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const product = cart.items.find(
      (item) => item.id === productId
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart.",
      });
    }

    product.quantity = quantity;

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product quantity updated.",
      cart: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update quantity.",
    });
  }
};

// Clear entire cart
export const clearUserCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty.",
        cart: [],
      });
    }

    cart.items = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully.",
      cart: [],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to clear cart.",
    });
  }
};
