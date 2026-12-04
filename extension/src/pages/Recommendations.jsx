
import { useEffect, useState } from "react";

import {
  Sparkles,
  RefreshCw,
  LoaderCircle,
  ShoppingBag,
  TrendingDown,
  ExternalLink,
  Heart,
  Tag,
  AlertCircle,
} from "lucide-react";

import {
  getSmartRecommendations,
} from "../services/recommendationService";

const formatPrice = (price, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(price);
};

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [preferences, setPreferences] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchRecommendations = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getSmartRecommendations();

      setRecommendations(data.recommendations || []);
      setPreferences(data.preferences || null);
    } catch (err) {
      setError(
        err.message || "Unable to load recommendations."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-blue-600"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="text-purple-600" size={24} />

            <h1 className="text-2xl font-bold text-gray-900">
              Smart Recommendations
            </h1>
          </div>

          <p className="text-sm text-gray-500">
            Discover shopping opportunities based on your
            shopping activity and price history.
          </p>
        </div>

        <button
          onClick={() => fetchRecommendations(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* Preferences */}
      {preferences && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-gray-500">
              <ShoppingBag size={18} />
              <span className="text-sm">Cart Products</span>
            </div>

            <p className="text-2xl font-bold text-gray-900">
              {preferences.cartProducts}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-gray-500">
              <Heart size={18} />
              <span className="text-sm">Wishlist Products</span>
            </div>

            <p className="text-2xl font-bold text-gray-900">
              {preferences.wishlistProducts}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-gray-500">
              <Tag size={18} />
              <span className="text-sm">Purchase Products</span>
            </div>

            <p className="text-2xl font-bold text-gray-900">
              {preferences.purchasedProducts}
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Recommendations */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Recommended Deals
          </h2>

          <span className="text-sm text-gray-500">
            {recommendations.length} products
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Sparkles
              size={40}
              className="mx-auto mb-4 text-gray-400"
            />

            <h3 className="mb-2 text-lg font-semibold text-gray-800">
              No recommendations yet
            </h3>

            <p className="mx-auto max-w-md text-sm text-gray-500">
              Save products to your cart or wishlist and
              record product prices to discover personalized
              price-drop opportunities.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

            {recommendations.map((product) => (
              <div
                key={`${product.productId}-${product.store}`}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Product Image */}
                <div className="relative flex h-48 items-center justify-center bg-gray-100">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-full w-full object-contain p-4"
                    />
                  ) : (
                    <ShoppingBag
                      size={48}
                      className="text-gray-300"
                    />
                  )}

                  <span className="absolute right-3 top-3 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    <TrendingDown
                      size={13}
                      className="mr-1 inline"
                    />
                    {product.percentageDrop}% OFF
                  </span>

                  {product.isWishlisted && (
                    <span className="absolute left-3 top-3 rounded-full bg-pink-100 px-3 py-1 text-xs font-medium text-pink-700">
                      <Heart
                        size={12}
                        className="mr-1 inline"
                      />
                      Wishlisted
                    </span>
                  )}
                </div>

                {/* Product Details */}
                <div className="space-y-3 p-5">

                  <h3 className="line-clamp-2 min-h-12 font-semibold text-gray-900">
                    {product.title}
                  </h3>

                  <p className="text-xs font-medium uppercase text-gray-500">
                    {product.store}
                  </p>

                  {/* Price */}
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold text-green-700">
                      {formatPrice(product.currentPrice)}
                    </span>

                    <span className="text-sm text-gray-400 line-through">
                      {formatPrice(product.previousPrice)}
                    </span>
                  </div>

                  {/* Savings */}
                  <div className="rounded-lg bg-green-50 p-3">
                    <p className="text-sm font-medium text-green-800">
                      You could save{" "}
                      {formatPrice(product.amountSaved)}
                    </p>
                  </div>

                  <p className="text-xs text-gray-500">
                    {product.reason}
                  </p>

                  <a
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Product
                    <ExternalLink size={15} />
                  </a>

                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
};

export default Recommendations;
