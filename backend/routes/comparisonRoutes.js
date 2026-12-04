
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  addToComparison,
  getComparison,
  removeFromComparison,
  clearComparison,
} from "../controllers/comparisonController.js";

const router = express.Router();

// Protect all comparison routes
router.use(protect);

// Get comparison products
router.get("/", getComparison);

// Add product
router.post("/", addToComparison);

// Clear comparison
router.delete("/clear", clearComparison);

// Remove individual product
router.delete("/:productId/:store", removeFromComparison);

export default router;
