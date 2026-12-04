
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getUserCart,
  addProductToCart,
  removeProductFromCart,
  updateCartQuantity,
  clearUserCart,
} from "../controllers/cartController.js";

const router = express.Router();

// All cart routes require authentication
router.use(protect);

// Get user's cart
router.get("/", getUserCart);

// Add product
router.post("/add", addProductToCart);

// Remove product
router.delete("/:productId", removeProductFromCart);

// Update quantity
router.patch("/:productId", updateCartQuantity);

// Clear cart
router.delete("/", clearUserCart);

export default router;
