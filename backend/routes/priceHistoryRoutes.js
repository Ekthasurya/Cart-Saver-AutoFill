
import express from "express";

import {
  recordPrice,
  getPriceHistory,
} from "../controllers/priceHistoryController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All price history routes require authentication
router.use(protect);

// Record product price
router.post("/", recordPrice);

// Get product price history
router.get("/:productId", getPriceHistory);

export default router;
