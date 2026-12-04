import Cart from "../models/Cart.js";
import Purchase from "../models/Purchase.js";
import Wishlist from "../models/Wishlist.js";
import PriceHistory from "../models/PriceHistory.js";
import Savings from "../models/Savings.js";

// Get personalized shopping recommendations
export const getSmartRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch user's shopping information
    const [cart, purchases, wishlist, savings] = await Promise.all([
      Cart.findOne({ user: userId }).lean(),

      Purchase.find({ user: userId })
        .sort({ purchaseDate: -1 })
        .limit(20)
        .lean(),

      Wishlist.findOne({ user: userId }).lean(),

      Savings.find({ user: userId }).sort({ savedAt: -1 }).limit(20).lean(),
    ]);

    const cartItems = cart?.items || [];
    const wishlistItems = wishlist?.products || [];

    const purchasedItems = purchases.flatMap(
      (purchase) => purchase.items || [],
    );

    // Collect preferred stores
    const storePreferences = {};

    const addStorePreference = (store) => {
      if (!store) return;

      const normalizedStore = store.toLowerCase();

      storePreferences[normalizedStore] =
        (storePreferences[normalizedStore] || 0) + 1;
    };

    cartItems.forEach((item) => addStorePreference(item.store));

    wishlistItems.forEach((item) => addStorePreference(item.store));

    purchasedItems.forEach((item) => addStorePreference(item.store));

    savings.forEach((item) => addStorePreference(item.store));

    const preferredStores = Object.keys(storePreferences);

    // Collect products already known to the user
    const wishlistKeys = new Set(
      wishlistItems.map((item) => `${item.productId}_${item.store}`),
    );

    const knownTitles = new Set(
      [...cartItems, ...wishlistItems, ...purchasedItems].map((item) =>
        (item.title || "").trim().toLowerCase(),
      ),
    );

    // Find products with at least two recorded prices
    const priceHistory = await PriceHistory.aggregate([
      {
        $sort: {
          recordedAt: -1,
        },
      },
      {
        $group: {
          _id: {
            productId: "$productId",
            store: "$store",
          },

          records: {
            $push: {
              title: "$title",
              price: "$price",
              url: "$url",
              recordedAt: "$recordedAt",
            },
          },
        },
      },
      {
        $project: {
          productId: "$_id.productId",
          store: "$_id.store",
          records: {
            $slice: ["$records", 2],
          },
        },
      },
    ]);

    const recommendations = [];

    for (const product of priceHistory) {
      const current = product.records[0];
      const previous = product.records[1];

      // Require at least two recorded prices
      if (!current || !previous) {
        continue;
      }

      // Recommend only actual price drops
      if (current.price >= previous.price) {
        continue;
      }

      // Consider products from preferred stores
      const store = product.store.toLowerCase();

      if (preferredStores.length > 0 && !preferredStores.includes(store)) {
        continue;
      }

      const productKey = `${product.productId}_${store}`;

      const isWishlisted = wishlistKeys.has(productKey);

      const titleKey = (current.title || "").trim().toLowerCase();

      const isAlreadyKnown = knownTitles.has(titleKey);

      const amountSaved = previous.price - current.price;
      const matchingItem = [
        ...wishlistItems,
        ...cartItems,
        ...purchasedItems,
      ].find(
        (item) =>
          (item.productId === product.productId ||
            item.id === product.productId) &&
          item.store?.toLowerCase() === store,
      );

      const productImage = matchingItem?.image || "";

      const percentageDrop =
        previous.price > 0
          ? Number(((amountSaved / previous.price) * 100).toFixed(2))
          : 0;

      // Give priority to wishlisted products
      const preferenceScore =
        (storePreferences[store] || 0) + (isWishlisted ? 10 : 0);

      recommendations.push({
        productId: product.productId,
        title: current.title,
        store,
        url: current.url,
        currentPrice: current.price,
        previousPrice: previous.price,
        amountSaved,
        percentageDrop,
        isWishlisted,
        isAlreadyKnown,
        preferenceScore,
        reason: isWishlisted
          ? "A wishlisted product has dropped in price."
          : "A product from your preferred store has dropped in price.",
        recordedAt: current.recordedAt,
        image: productImage,
      });
    }

    // Sort by wishlist priority, then largest percentage drop
    recommendations.sort((a, b) => {
      if (a.isWishlisted !== b.isWishlisted) {
        return Number(b.isWishlisted) - Number(a.isWishlisted);
      }

      if (a.preferenceScore !== b.preferenceScore) {
        return b.preferenceScore - a.preferenceScore;
      }

      return b.percentageDrop - a.percentageDrop;
    });

    // Remove unnecessary internal fields
    const formattedRecommendations = recommendations
      .slice(0, 20)
      .map(({ preferenceScore, isAlreadyKnown, ...product }) => product);

    return res.status(200).json({
      success: true,
      count: formattedRecommendations.length,

      preferences: {
        stores: preferredStores,
        cartProducts: cartItems.length,
        purchasedProducts: purchasedItems.length,
        wishlistProducts: wishlistItems.length,
      },

      recommendations: formattedRecommendations,
    });
  } catch (error) {
    console.error("Smart recommendations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate recommendations.",
    });
  }
};
