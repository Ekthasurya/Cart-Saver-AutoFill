
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getSmartRecommendations,
} from "../controllers/recommendationController.js";

const router = express.Router();

// Get personalized shopping recommendations
router.get("/", protect, getSmartRecommendations);

export default router;
