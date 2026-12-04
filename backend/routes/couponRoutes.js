
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  applyCoupon,
  suggestBestCoupon,
  getCartCouponRecommendations,
} from "../controllers/couponController.js";

const router = express.Router();

router.use(protect);

// Apply coupon manually
router.post("/apply", applyCoupon);

// Suggest best coupon using subtotal
router.get("/best", suggestBestCoupon);

// Smart coupon recommendations based on saved cart
router.get("/recommendations", getCartCouponRecommendations);

export default router;
