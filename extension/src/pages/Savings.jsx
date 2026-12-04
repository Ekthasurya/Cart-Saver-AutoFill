
import { useEffect, useState } from "react";
import {
  PiggyBank,
  Tag,
  TrendingDown,
  Trash2,
  RefreshCw,
  Plus,
  LoaderCircle,
  Calendar,
} from "lucide-react";

import {
  getSavings,
  createSavings,
  deleteSavings,
} from "../services/savingsService";

const initialForm = {
  type: "coupon",
  amount: "",
  currency: "INR",
  store: "amazon",
  productTitle: "",
  couponCode: "",
  originalPrice: "",
  paidPrice: "",
  notes: "",
};

const formatCurrency = (amount, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const Savings = () => {
  const [savings, setSavings] = useState([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSavings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSavings();

      setSavings(data.savings || []);
      setTotalSavings(data.totalSavings || 0);
    } catch (err) {
      setError(err.message || "Unable to load savings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavings();
  }, []);

  const couponSavings = savings
    .filter((item) => item.type === "coupon")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const priceDropSavings = savings
    .filter((item) => item.type === "price_drop")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        amount: Number(form.amount),
      };

      if (form.type === "price_drop") {
        payload.originalPrice = Number(form.originalPrice);
        payload.paidPrice = Number(form.paidPrice);
        payload.amount =
          payload.originalPrice - payload.paidPrice;
      }

      await createSavings(payload);

      setForm(initialForm);
      setSuccess("Savings record added successfully.");

      await fetchSavings();
    } catch (err) {
      setError(err.message || "Unable to save record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this savings record?")) return;

    try {
      setDeletingId(id);
      setError("");

      await deleteSavings(id);
      await fetchSavings();
    } catch (err) {
      setError(err.message || "Unable to delete record.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Savings Tracker
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track coupon discounts and price-drop savings.
            </p>
          </div>

          <button
            onClick={fetchSavings}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Recorded Savings
              </p>
              <PiggyBank className="text-green-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-slate-900">
              {formatCurrency(totalSavings)}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Coupon Savings
              </p>
              <Tag className="text-blue-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-slate-900">
              {formatCurrency(couponSavings)}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Price Drop Savings
              </p>
              <TrendingDown className="text-purple-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-slate-900">
              {formatCurrency(priceDropSavings)}
            </h2>
          </div>

        </div>

        {/* Add Savings Form */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Record New Savings
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Savings Type
              </label>

              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 p-2.5 outline-none focus:border-blue-500"
              >
                <option value="coupon">Coupon Discount</option>
                <option value="price_drop">Price Drop</option>
              </select>
            </div>

            {form.type === "coupon" ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Amount Saved
                    </label>
                    <input
                      type="number"
                      name="amount"
                      min="0.01"
                      step="0.01"
                      required
                      value={form.amount}
                      onChange={handleChange}
                      placeholder="300"
                      className="w-full rounded-lg border border-slate-300 p-2.5"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Coupon Code
                    </label>
                    <input
                      type="text"
                      name="couponCode"
                      value={form.couponCode}
                      onChange={handleChange}
                      placeholder="SAVE300"
                      className="w-full rounded-lg border border-slate-300 p-2.5"
                    />
                  </div>

                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Product Name
                  </label>
                  <input
                    type="text"
                    name="productTitle"
                    value={form.productTitle}
                    onChange={handleChange}
                    placeholder="Product name"
                    className="w-full rounded-lg border border-slate-300 p-2.5"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Product Name
                  </label>
                  <input
                    type="text"
                    name="productTitle"
                    value={form.productTitle}
                    onChange={handleChange}
                    placeholder="Product name"
                    required
                    className="w-full rounded-lg border border-slate-300 p-2.5"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Original Price
                    </label>
                    <input
                      type="number"
                      name="originalPrice"
                      min="0.01"
                      step="0.01"
                      required
                      value={form.originalPrice}
                      onChange={handleChange}
                      placeholder="2500"
                      className="w-full rounded-lg border border-slate-300 p-2.5"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Paid Price
                    </label>
                    <input
                      type="number"
                      name="paidPrice"
                      min="0"
                      step="0.01"
                      required
                      value={form.paidPrice}
                      onChange={handleChange}
                      placeholder="2000"
                      className="w-full rounded-lg border border-slate-300 p-2.5"
                    />
                  </div>

                </div>

                {Number(form.originalPrice) > 0 &&
                  Number(form.paidPrice) >= 0 && (
                    <p className="text-sm font-medium text-green-700">
                      Estimated savings:{" "}
                      {formatCurrency(
                        Math.max(
                          0,
                          Number(form.originalPrice) -
                            Number(form.paidPrice)
                        )
                      )}
                    </p>
                  )}
              </>
            )}

            <div className="grid gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Store
                </label>
                <select
                  name="store"
                  value={form.store}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 p-2.5"
                >
                  <option value="amazon">Amazon</option>
                  <option value="flipkart">Flipkart</option>
                  <option value="ebay">eBay</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Currency
                </label>
                <select
                  name="currency"
                  value={form.currency}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 p-2.5"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>

            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                rows="2"
                value={form.notes}
                onChange={handleChange}
                placeholder="Add a note..."
                className="w-full rounded-lg border border-slate-300 p-2.5"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
              {saving ? "Saving..." : "Record Savings"}
            </button>

          </form>
        </div>

        {/* Savings History */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Savings History
          </h2>

          {loading ? (
            <div className="flex justify-center py-10">
              <LoaderCircle className="animate-spin text-blue-600" size={28} />
            </div>
          ) : savings.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              <PiggyBank className="mx-auto mb-3 text-slate-400" size={36} />
              <p>No savings records yet.</p>
            </div>
          ) : (
            <div className="space-y-3">

              {savings.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex items-start gap-3">

                    <div className="rounded-lg bg-slate-100 p-2">
                      {item.type === "coupon" ? (
                        <Tag className="text-blue-600" size={20} />
                      ) : (
                        <TrendingDown className="text-purple-600" size={20} />
                      )}
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {item.productTitle || "Shopping savings"}
                      </h3>

                      <p className="mt-1 text-sm capitalize text-slate-500">
                        {item.type === "price_drop"
                          ? "Price Drop"
                          : "Coupon Discount"}
                        {" · "}
                        {item.store || "Other"}
                      </p>

                      {item.couponCode && (
                        <p className="mt-1 text-xs text-slate-500">
                          Code: {item.couponCode}
                        </p>
                      )}

                      {item.notes && (
                        <p className="mt-1 text-sm text-slate-500">
                          {item.notes}
                        </p>
                      )}

                      <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                        <Calendar size={13} />
                        {new Date(item.savedAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                  </div>

                  <div className="flex items-center gap-4">
                    <p className="font-bold text-green-700">
                      +{formatCurrency(item.amount, item.currency || "INR")}
                    </p>

                    <button
                      onClick={() => handleDelete(item._id)}
                      disabled={deletingId === item._id}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                      title="Delete savings record"
                    >
                      {deletingId === item._id ? (
                        <LoaderCircle size={18} className="animate-spin" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

        <p className="text-xs text-slate-500">
          Savings are manually recorded estimates. They are not verified
          against actual checkout or payment transactions.
        </p>

      </div>
    </div>
  );
};

export default Savings;
