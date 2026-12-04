
import { useEffect, useState } from "react";

import {
  Tag,
  ShoppingBag,
  TrendingDown,
  Clock,
  RefreshCw,
  TicketPercent,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import {
  getCartCouponRecommendations,
} from "../services/couponService";

const formatPrice = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const formatStore = (store) => {
  return store.charAt(0).toUpperCase() + store.slice(1);
};

const CouponRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [storeSubtotals, setStoreSubtotals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCartCouponRecommendations();

      if (!data.success) {
        throw new Error(data.message);
      }

      setRecommendations(data.recommendations || []);
      setStoreSubtotals(data.storeSubtotals || []);
    } catch (err) {
      setError(
        err.message || "Failed to load coupon recommendations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-3 text-gray-600">
          Finding the best coupons for you...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <TicketPercent className="h-7 w-7 text-blue-600" />

              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Smart Coupon Recommendations
              </h1>
            </div>

            <p className="text-gray-500">
              Discover the best available discounts for your saved cart.
            </p>
          </div>

          <button
            onClick={fetchRecommendations}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Store Subtotals */}
        {storeSubtotals.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Your Cart by Store
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {storeSubtotals.map((item) => (
                <div
                  key={item.store}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-center gap-2 text-gray-500">
                    <ShoppingBag className="h-5 w-5" />
                    <span className="font-medium">
                      {formatStore(item.store)}
                    </span>
                  </div>

                  <p className="text-2xl font-bold text-gray-900">
                    {formatPrice(item.subtotal)}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Cart subtotal
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recommendations */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900">
              Recommended Coupons
            </h2>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
              {recommendations.length} found
            </span>
          </div>

          {recommendations.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
              <Tag className="mx-auto mb-4 h-12 w-12 text-gray-400" />

              <h3 className="text-lg font-semibold text-gray-800">
                No eligible coupons found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Add products to your cart or check again when new coupons
                become available.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {recommendations.map((coupon, index) => (
                <div
                  key={`${coupon.code}-${coupon.store}`}
                  className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {index === 0 && (
                    <span className="absolute right-4 top-4 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Best Savings
                    </span>
                  )}

                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-3">
                      <Tag className="h-6 w-6 text-blue-600" />
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-900">
                        {coupon.code}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {formatStore(coupon.store)}
                      </p>
                    </div>
                  </div>

                  <div className="mb-5 rounded-lg bg-green-50 p-4">
                    <p className="text-sm text-green-700">
                      You save
                    </p>

                    <p className="text-3xl font-bold text-green-700">
                      {formatPrice(coupon.discount)}
                    </p>

                    <div className="mt-2 flex items-center gap-2 text-sm text-green-700">
                      <TrendingDown className="h-4 w-4" />
                      {coupon.savingsPercentage}% savings
                    </div>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">
                        Cart subtotal
                      </span>

                      <span className="font-medium text-gray-800">
                        {formatPrice(coupon.subtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">
                        Discount
                      </span>

                      <span className="font-semibold text-green-600">
                        -{formatPrice(coupon.discount)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3 border-t border-gray-100 pt-3">
                      <span className="font-semibold text-gray-800">
                        Estimated total
                      </span>

                      <span className="font-bold text-gray-900">
                        {formatPrice(coupon.total)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">
                        Minimum order
                      </span>

                      <span className="text-gray-700">
                        {formatPrice(coupon.minOrderAmount)}
                      </span>
                    </div>

                    {coupon.expiresAt && (
                      <div className="flex items-center gap-2 border-t border-gray-100 pt-3 text-gray-500">
                        <Clock className="h-4 w-4" />

                        <span>
                          Expires:{" "}
                          {new Date(coupon.expiresAt).toLocaleDateString(
                            "en-IN"
                          )}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                    <CheckCircle className="h-4 w-4 shrink-0" />
                    Eligible for your saved cart
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CouponRecommendations;
