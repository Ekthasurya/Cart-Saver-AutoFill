import cron from "node-cron";
import Wishlist from "../models/Wishlist.js";

export const checkWishlistPrices = async () => {
  try {
    console.log("Starting scheduled price tracking...");

    const wishlists = await Wishlist.find({
      "products.0": { $exists: true },
    });

    let productCount = 0;

    for (const wishlist of wishlists) {
      for (const product of wishlist.products) {
        if (!product.url || !product.productId || !product.store) {
          continue;
        }

        productCount++;

        console.log(
          `Price check pending: ${product.title} (${product.store})`
        );
      }
    }

    console.log(
      `Scheduled price tracking completed. ${productCount} products found.`
    );
  } catch (error) {
    console.error("Scheduled price tracking error:", error.message);
  }
};

export const startPriceTrackingScheduler = () => {
  cron.schedule("0 */6 * * *", async () => {
    await checkWishlistPrices();
  });

  console.log("Price tracking scheduler started (every 6 hours).");

  // Run once immediately when the server starts
  checkWishlistPrices();
};