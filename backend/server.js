import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import priceHistoryRoutes from "./routes/priceHistoryRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import comparisonRoutes from "./routes/comparisonRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import savingsRoutes from "./routes/savingsRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import { startPriceTrackingScheduler } from "./services/priceTrackingService.js";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();

// Middleware
app.use(helmet());

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "chrome-extension://mgceoicdbfibiphmojibohjhfomfpehp",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. Postman).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  })
);

// Parse JSON requests BEFORE registering routes
app.use(express.json());

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Cart Saver API is running!",
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Cart Routes
app.use("/api/cart", cartRoutes);

// Coupon Routes
app.use("/api/coupons", couponRoutes);

// Wishlist Routes
app.use("/api/wishlist", wishlistRoutes);

// Price History Routes
app.use("/api/price-history", priceHistoryRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/comparison", comparisonRoutes);
app.use("/api/budget", budgetRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/savings", savingsRoutes);
app.use("/api/recommendations", recommendationRoutes);

// Connect Database and Start Server
// Connect Database and Start Server
const startServer = async () => {
  try {
    await connectDB();

    // Start scheduled price tracking
    startPriceTrackingScheduler();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

