
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  createSavings,
  getSavings,
  deleteSavings,
} from "../controllers/savingsController.js";

const router = express.Router();

// All savings routes require authentication
router.use(protect);

// Record savings
router.post("/", createSavings);

// Get savings history
router.get("/", getSavings);

// Delete savings record
router.delete("/:savingsId", deleteSavings);

export default router;
