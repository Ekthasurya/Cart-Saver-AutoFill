
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  createPurchase,
  getPurchaseHistory,
  deletePurchase,
} from "../controllers/purchaseController.js";

const router = express.Router();

// All purchase routes require authentication
router.use(protect);

// Record a purchase
router.post("/", createPurchase);

// Get purchase history
router.get("/", getPurchaseHistory);

// Delete a purchase record
router.delete("/:purchaseId", deletePurchase);

export default router;
