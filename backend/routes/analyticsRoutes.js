
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getMonthlySpending,
} from "../controllers/analyticsController.js";

import {
  getCategorySpending,
} from "../controllers/categoryAnalyticsController.js";

const router = express.Router();

// All analytics routes require authentication
router.use(protect);

// Monthly spending analytics
router.get("/monthly-spending", getMonthlySpending);

// Category-based spending analytics
router.get("/category-spending", getCategorySpending);

export default router;
