
import express from "express";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateAutofillProfile,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get current logged-in user
router.get("/me", protect, getCurrentUser);

// Update Smart Autofill profile
router.put("/autofill-profile", protect, updateAutofillProfile);

export default router;
