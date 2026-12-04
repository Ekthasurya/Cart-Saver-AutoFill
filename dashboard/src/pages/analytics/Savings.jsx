
import { useEffect, useState } from "react";

import {
  Wallet,
  Tag,
  TrendingDown,
  Trash2,
  LoaderCircle,
  RefreshCw,
  CalendarDays,
  Plus,
  X,
} from "lucide-react";

import {
  getSavings,
  createSavings,
  deleteSavings,
} from "../../services/savingsService";

const initialForm = {
  type: "coupon",
  amount: "",
  currency: "INR",
  store: "",
  productTitle: "",
  couponCode: "",
  originalPrice: "",
  paidPrice: "",
  notes: "",
};

const formatPrice = (amount, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  } catch {
    return `${currency} ${amount}`;
  }
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const Savings = () => {
  const [savings, setSavings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSavings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSavings();
      setSavings(response.savings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load savings history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTypeChange = (type) => {
    setForm({
      ...initialForm,
      type,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid savings amount greater than zero.");
      return;
    }

    if (form.type === "price_drop") {
      const original = Number(form.originalPrice);
      const paid = Number(form.paidPrice);

      if (
        !Number.isFinite(original) ||
        !Number.isFinite(paid) ||
        original <= paid ||
        paid < 0
      ) {
        setError(
          "Original price must be greater than paid price."
        );
        return;
      }

      if (Math.abs(original - paid - amount) > 0.01) {
        setError(
          "Savings amount must equal original price minus paid price."
        );
        return;
      }
    }

    try {
      setSaving(true);

      const savingsData = {
        ...form,
        amount,
        originalPrice:
          form.type === "price_drop"
            ? Number(form.originalPrice)
            : undefined,
        paidPrice:
          form.type === "price_drop"
            ? Number(form.paidPrice)
            : undefined,
        couponCode:
          form.type === "coupon" ? form.couponCode : "",
      };

      await createSavings(savingsData);

      setForm(initialForm);
      setShowForm(false);
      setSuccess("Savings recorded successfully.");

      await fetchSavings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to record savings."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (savingsId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this savings record?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(savingsId);
      setError("");
      setSuccess("");

      await deleteSavings(savingsId);
      await fetchSavings();

      setSuccess("Savings record deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete savings record."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Calculate totals separately by currency.
  const totalsByCurrency = savings.reduce((totals, item) => {
    const currency = item.currency || "INR";
    totals[currency] =
      (totals[currency] || 0) + Number(item.amount || 0);

    return totals;
  }, {});

  const couponSavings = savings.filter(
    (item) => item.type === "coupon"
  );

  const priceDropSavings = savings.filter(
    (item) => item.type === "price_drop"
  );

  const getTypeTotal = (items, currency) =>
    items
      .filter((item) => (item.currency || "INR") === currency)
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Savings History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track the money you save while shopping.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchSavings}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Close" : "Record Savings"}
          </button>
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Record Savings Form */}
      {showForm && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Record New Savings
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Enter the details of your shopping savings.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Savings Type */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Savings Type
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleTypeChange("coupon")}
                  className={`flex items-center gap-3 rounded-lg border p-4 text-left ${
                    form.type === "coupon"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <Tag size={21} />
                  <span className="text-sm font-semibold">
                    Coupon Savings
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTypeChange("price_drop")}
                  className={`flex items-center gap-3 rounded-lg border p-4 text-left ${
                    form.type === "price_drop"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <TrendingDown size={21} />
                  <span className="text-sm font-semibold">
                    Price Drop Savings
                  </span>
                </button>
              </div>
            </div>

            {/* Product and Store */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Product Name
                </label>

                <input
                  name="productTitle"
                  value={form.productTitle}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Store
                </label>

                <select
                  name="store"
                  value={form.store}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select store</option>
                  <option value="amazon">Amazon</option>
                  <option value="flipkart">Flipkart</option>
                  <option value="ebay">eBay</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* Currency */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Currency
              </label>

              <select
                name="currency"
                value={form.currency}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 sm:w-1/2"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            {/* Coupon Fields */}
            {form.type === "coupon" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Coupon Code
                </label>

                <input
                  name="couponCode"
                  value={form.couponCode}
                  onChange={handleChange}
                  placeholder="Example: SAVE20"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
            )}

            {/* Price Drop Fields */}
            {form.type === "price_drop" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Original Price
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="originalPrice"
                    value={form.originalPrice}
                    onChange={handleChange}
                    placeholder="Enter original price"
                    required
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Paid Price
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="paidPrice"
                    value={form.paidPrice}
                    onChange={handleChange}
                    placeholder="Enter paid price"
                    required
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Savings Amount */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Amount Saved
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="Enter amount saved"
                required
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              {form.type === "price_drop" && (
                <p className="mt-1 text-xs text-slate-500">
                  Must equal Original Price minus Paid Price.
                </p>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Notes (Optional)
              </label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={3}
                placeholder="Add additional details..."
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
              {saving ? "Saving..." : "Save Record"}
            </button>
          </form>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle
            size={36}
            className="animate-spin text-blue-600"
          />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <Wallet className="text-green-600" size={23} />
                <p className="text-sm text-slate-500">
                  Total Savings
                </p>
              </div>

              {Object.keys(totalsByCurrency).length === 0 ? (
                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                  {formatPrice(0)}
                </h2>
              ) : (
                Object.entries(totalsByCurrency).map(
                  ([currency, total]) => (
                    <h2
                      key={currency}
                      className="mt-3 text-xl font-bold text-slate-900"
                    >
                      {formatPrice(total, currency)}
                    </h2>
                  )
                )
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <Tag className="text-blue-600" size={23} />
                <p className="text-sm text-slate-500">
                  Coupon Savings
                </p>
              </div>

              {Object.keys(totalsByCurrency).length === 0 ? (
                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                  {formatPrice(0)}
                </h2>
              ) : (
                Object.keys(totalsByCurrency).map((currency) => (
                  <h2
                    key={currency}
                    className="mt-3 text-xl font-bold text-slate-900"
                  >
                    {formatPrice(
                      getTypeTotal(couponSavings, currency),
                      currency
                    )}
                  </h2>
                ))
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <TrendingDown className="text-purple-600" size={23} />
                <p className="text-sm text-slate-500">
                  Price Drop Savings
                </p>
              </div>

              {Object.keys(totalsByCurrency).length === 0 ? (
                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                  {formatPrice(0)}
                </h2>
              ) : (
                Object.keys(totalsByCurrency).map((currency) => (
                  <h2
                    key={currency}
                    className="mt-3 text-xl font-bold text-slate-900"
                  >
                    {formatPrice(
                      getTypeTotal(priceDropSavings, currency),
                      currency
                    )}
                  </h2>
                ))
              )}
            </div>
          </div>

          {/* Savings Records */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Savings Records
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {savings.length} recorded savings entries
                </p>
              </div>

              <Wallet size={22} className="text-blue-600" />
            </div>

            {savings.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
                <Wallet size={42} className="text-slate-300" />

                <h3 className="mt-4 font-semibold text-slate-800">
                  No savings records yet
                </h3>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  Click Record Savings to add your first coupon or
                  price-drop saving.
                </p>

                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Record Your First Savings
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {savings.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <div
                        className={`rounded-lg p-3 ${
                          item.type === "coupon"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-purple-50 text-purple-600"
                        }`}
                      >
                        {item.type === "coupon" ? (
                          <Tag size={21} />
                        ) : (
                          <TrendingDown size={21} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-slate-800">
                          {item.productTitle || "Shopping Savings"}
                        </h3>

                        <p className="mt-1 text-sm capitalize text-slate-500">
                          {item.type === "coupon"
                            ? "Coupon Discount"
                            : "Price Drop"}
                          {item.store ? ` · ${item.store}` : ""}
                        </p>

                        {item.couponCode && (
                          <p className="mt-1 text-xs text-blue-600">
                            Coupon: {item.couponCode}
                          </p>
                        )}

                        {item.type === "price_drop" && (
                          <p className="mt-1 text-xs text-slate-500">
                            Original:{" "}
                            {formatPrice(
                              item.originalPrice,
                              item.currency
                            )}
                            {" · "}
                            Paid:{" "}
                            {formatPrice(
                              item.paidPrice,
                              item.currency
                            )}
                          </p>
                        )}

                        {item.notes && (
                          <p className="mt-1 text-xs text-slate-400">
                            {item.notes}
                          </p>
                        )}

                        <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                          <CalendarDays size={13} />
                          {formatDate(item.savedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-right">
                        <p className="font-bold text-green-600">
                          +{formatPrice(item.amount, item.currency)}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Money saved
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        disabled={deletingId === item._id}
                        aria-label="Delete savings record"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        {deletingId === item._id ? (
                          <LoaderCircle
                            size={18}
                            className="animate-spin"
                          />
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
        </>
      )}
    </div>
  );
};

export default Savings;
