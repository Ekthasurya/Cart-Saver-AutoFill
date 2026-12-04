
import { useEffect, useState } from "react";

import {
  ShoppingBag,
  Trash2,
  ExternalLink,
  CalendarDays,
  Store,
  IndianRupee,
  LoaderCircle,
  RefreshCw,
  Package,
} from "lucide-react";

import {
  getPurchaseHistory,
  deletePurchase,
} from "../services/purchaseService";

const ShoppingHistory = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPurchaseHistory();

      setPurchases(response.purchases || []);
    } catch (err) {
      setError(err.message || "Failed to load shopping history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (purchaseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this purchase record?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(purchaseId);

      await deletePurchase(purchaseId);

      setPurchases((previous) =>
        previous.filter((purchase) => purchase._id !== purchaseId)
      );
    } catch (err) {
      alert(err.message || "Failed to delete purchase.");
    } finally {
      setDeletingId("");
    }
  };

  const totalSpent = purchases.reduce(
    (total, purchase) => total + Number(purchase.totalAmount || 0),
    0
  );

  const totalProducts = purchases.reduce(
    (total, purchase) =>
      total +
      purchase.items.reduce(
        (count, item) => count + Number(item.quantity || 0),
        0
      ),
    0
  );

  const formatPrice = (amount, currency = "INR") => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={36} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Shopping History
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track your recorded purchases and shopping activity.
            </p>
          </div>

          <button
            onClick={fetchHistory}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <ShoppingBag size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Purchases
                </p>

                <h2 className="text-2xl font-bold text-slate-900">
                  {purchases.length}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-100 p-3 text-green-600">
                <IndianRupee size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Recorded Spending
                </p>

                <h2 className="text-2xl font-bold text-slate-900">
                  {formatPrice(totalSpent)}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                <Package size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Products Purchased
                </p>

                <h2 className="text-2xl font-bold text-slate-900">
                  {totalProducts}
                </h2>
              </div>
            </div>
          </div>

        </div>

        {/* Purchase list */}
        <div className="space-y-4">

          <h2 className="text-lg font-semibold text-slate-900">
            Recent Purchases
          </h2>

          {purchases.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <ShoppingBag
                size={42}
                className="mx-auto mb-4 text-slate-400"
              />

              <h3 className="text-lg font-semibold text-slate-800">
                No purchase history yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Your recorded purchases will appear here.
              </p>
            </div>
          ) : (
            purchases.map((purchase) => (
              <div
                key={purchase._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >

                {/* Purchase header */}
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:p-5">

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CalendarDays
                        size={16}
                        className="text-slate-400"
                      />

                      <span className="text-sm font-medium text-slate-700">
                        {formatDate(purchase.purchaseDate)}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Purchase ID: {purchase._id}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">

                    <div>
                      <p className="text-xs text-slate-500">
                        Purchase Total
                      </p>

                      <p className="text-lg font-bold text-slate-900">
                        {formatPrice(
                          purchase.totalAmount,
                          purchase.currency
                        )}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(purchase._id)}
                      disabled={deletingId === purchase._id}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                      title="Delete purchase record"
                    >
                      {deletingId === purchase._id ? (
                        <LoaderCircle size={19} className="animate-spin" />
                      ) : (
                        <Trash2 size={19} />
                      )}
                    </button>

                  </div>
                </div>

                {/* Purchased products */}
                <div className="divide-y divide-slate-100">

                  {purchase.items.map((item, index) => (
                    <div
                      key={`${purchase._id}-${item.id}-${index}`}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                    >

                      <img
                        src={item.image || "https://placehold.co/100x100?text=Product"}
                        alt={item.title}
                        className="h-20 w-20 rounded-xl border border-slate-100 object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-slate-800">
                          {item.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Store size={14} />
                            {item.store}
                          </span>

                          <span>
                            Quantity: {item.quantity}
                          </span>

                          <span>
                            {item.category}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-medium text-slate-700">
                          {item.price}
                        </p>
                      </div>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                      >
                        View Product
                        <ExternalLink size={14} />
                      </a>

                    </div>
                  ))}

                </div>

                {purchase.notes && (
                  <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-sm text-slate-500">
                    Notes: {purchase.notes}
                  </div>
                )}

              </div>
            ))
          )}

        </div>

      </div>
    </div>
  );
};

export default ShoppingHistory;
