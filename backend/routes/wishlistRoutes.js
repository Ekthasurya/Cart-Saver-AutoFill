
import express from "express";

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  updateTargetPrice,
} from "../controllers/wishlistController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All wishlist routes require authentication
router.use(protect);

// Get wishlist
router.get("/", getWishlist);

// Add product
router.post("/", addToWishlist);

// Remove product
router.delete("/:productId", removeFromWishlist);

// Update target price
router.patch("/:productId/target-price", updateTargetPrice);

export default router;
