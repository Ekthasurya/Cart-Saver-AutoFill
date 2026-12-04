import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getBudget,
  updateBudget,
} from "../controllers/budgetController.js";

const router = express.Router();

router.use(protect);

router.get("/", getBudget);
router.put("/", updateBudget);

export default router;