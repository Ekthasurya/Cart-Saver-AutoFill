
import { useEffect, useState } from "react";

import {
  TicketPercent,
  Sparkles,
  Copy,
  Check,
  LoaderCircle,
  RefreshCw,
  Tag,
} from "lucide-react";

import {
  applyCoupon,
  getCouponRecommendations,
} from "../../services/couponService";

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);
};

const Coupons = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [storeSubtotals, setStoreSubtotals] = useState([]);

  const [code, setCode] = useState("");
  const [subtotal, setSubtotal] = useState("");
  const [store, setStore] = useState("amazon");

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCouponRecommendations();

      setRecommendations(response.recommendations || []);
      setStoreSubtotals(response.storeSubtotals || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load coupon recommendations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setAppliedCoupon(null);

    if (!code.trim() || subtotal === "") {
      setError("Please enter a coupon code and subtotal.");
      return;
    }

    const amount = Number(subtotal);

    if (!Number.isFinite(amount) || amount < 0) {
      setError("Please enter a valid subtotal.");
      return;
    }

    try {
      setApplying(true);

      const response = await applyCoupon({
        code: code.trim(),
        subtotal: amount,
        store,
      });

      setAppliedCoupon(response);
      setMessage(response.message || "Coupon applied successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to apply coupon."
      );
    } finally {
      setApplying(false);
    }
  };

  const handleCopy = async (couponCode) => {
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopiedCode(couponCode);

      setTimeout(() => {
        setCopiedCode("");
      }, 2000);
    } catch {
      setError("Unable to copy coupon code.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Coupons & Offers
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Discover the best available discounts for your shopping.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchRecommendations}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Error and success messages */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Manual coupon application */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
            <TicketPercent size={23} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Apply Coupon
            </h2>

            <p className="text-sm text-slate-500">
              Enter a coupon code to calculate your savings.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleApplyCoupon}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Coupon Code
            </label>

            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter coupon code"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 uppercase outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Cart Subtotal (₹)
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
              placeholder="Enter subtotal"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Shopping Store
            </label>

            <select
              value={store}
              onChange={(e) => setStore(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="amazon">Amazon</option>
              <option value="flipkart">Flipkart</option>
              <option value="ebay">eBay</option>
              <option value="all">All Stores</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={applying}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {applying ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Applying...
                </>
              ) : (
                "Apply Coupon"
              )}
            </button>
          </div>
        </form>

        {/* Applied coupon result */}
        {appliedCoupon && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
            <h3 className="font-semibold text-green-800">
              Coupon Applied Successfully!
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-green-700">Subtotal</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatPrice(appliedCoupon.subtotal)}
                </p>
              </div>

              <div>
                <p className="text-xs text-green-700">Discount</p>
                <p className="mt-1 font-semibold text-green-700">
                  -{formatPrice(appliedCoupon.discount)}
                </p>
              </div>

              <div>
                <p className="text-xs text-green-700">Final Total</p>
                <p className="mt-1 font-bold text-slate-900">
                  {formatPrice(appliedCoupon.total)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Store subtotals */}
      {storeSubtotals.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 font-semibold text-slate-900">
            Your Cart by Store
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {storeSubtotals.map((item) => (
              <div
                key={item.store}
                className="rounded-lg bg-slate-50 p-4"
              >
                <p className="text-sm capitalize text-slate-500">
                  {item.store}
                </p>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatPrice(item.subtotal)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Smart recommendations */}
      <div>
        <div className="mb-5 flex items-center gap-3">
          <Sparkles size={23} className="text-amber-500" />

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Smart Coupon Recommendations
            </h2>

            <p className="text-sm text-slate-500">
              Best eligible discounts calculated from your saved cart.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center">
            <LoaderCircle
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : recommendations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <Tag
              size={40}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No eligible coupons found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Add products to your cart or check back when new coupons are available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {recommendations.map((coupon, index) => (
              <div
                key={`${coupon.code}-${coupon.store}-${index}`}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
                    <TicketPercent size={22} />
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Save {coupon.savingsPercentage}%
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {coupon.code}
                </h3>

                <p className="mt-1 text-sm capitalize text-slate-500">
                  Valid on {coupon.store}
                </p>

                <div className="mt-4 space-y-2 rounded-lg bg-slate-50 p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Cart subtotal</span>
                    <span className="font-medium text-slate-800">
                      {formatPrice(coupon.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">You save</span>
                    <span className="font-semibold text-green-600">
                      {formatPrice(coupon.discount)}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-slate-200 pt-2">
                    <span className="text-sm font-semibold text-slate-700">
                      Final total
                    </span>

                    <span className="font-bold text-slate-900">
                      {formatPrice(coupon.total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(coupon.code)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                  {copiedCode === coupon.code ? (
                    <>
                      <Check size={17} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={17} />
                      Copy Coupon Code
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Coupons;
