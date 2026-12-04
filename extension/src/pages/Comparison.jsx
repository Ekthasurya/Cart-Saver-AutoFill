
import { useEffect, useState } from "react";

import {
  ArrowLeftRight,
  Trash2,
  ExternalLink,
  LoaderCircle,
  PackageOpen,
  TrendingDown,
  ShoppingCart,
  X,
} from "lucide-react";

import {
  getComparison,
  removeFromComparison,
  clearComparison,
} from "../services/comparisonService";

function Comparison() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load comparison products
  const loadComparison = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getComparison();

      setProducts(response.products || []);
    } catch (err) {
      setError(err.message || "Failed to load comparison.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComparison();
  }, []);

  // Find cheapest product
  const cheapestPrice =
    products.length > 0
      ? Math.min(...products.map((product) => product.price))
      : null;

  // Remove product
  const handleRemove = async (product) => {
    const key = `${product.productId}-${product.store}`;

    try {
      setActionLoading(key);
      setError("");
      setMessage("");

      const response = await removeFromComparison(
        product.productId,
        product.store
      );

      setProducts(response.products || []);

      setMessage("Product removed successfully.");
    } catch (err) {
      setError(err.message || "Failed to remove product.");
    } finally {
      setActionLoading("");
    }
  };

  // Clear comparison
  const handleClear = async () => {
    try {
      setActionLoading("clear");
      setError("");
      setMessage("");

      await clearComparison();

      setProducts([]);

      setMessage("Comparison list cleared.");
    } catch (err) {
      setError(err.message || "Failed to clear comparison.");
    } finally {
      setActionLoading("");
    }
  };

  // Format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="w-full min-h-[400px] flex flex-col items-center justify-center">
        <LoaderCircle
          size={30}
          className="animate-spin text-emerald-600"
        />

        <p className="text-sm text-gray-500 mt-3">
          Loading comparison...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[400px] bg-gray-50 px-4 pb-6">

      {/* Header */}
      <div className="flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
            <ArrowLeftRight size={20} />
          </div>

          <div>
            <h2 className="font-bold text-lg">
              Product Comparison
            </h2>

            <p className="text-xs text-gray-500">
              Compare prices and find better deals
            </p>
          </div>
        </div>

        {products.length > 0 && (
          <button
            onClick={handleClear}
            disabled={actionLoading === "clear"}
            className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1 disabled:opacity-50"
          >
            {actionLoading === "clear" ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}

            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg text-sm mb-4">
          {message}
        </div>
      )}

      {/* Empty state */}
      {products.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-xl p-8 text-center mt-4">
          <PackageOpen
            size={42}
            className="mx-auto text-gray-300"
          />

          <h3 className="font-semibold mt-4">
            No Products to Compare
          </h3>

          <p className="text-xs text-gray-500 mt-2">
            Detect a product and add it to your comparison list.
          </p>
        </div>
      ) : (
        <>
          {/* Product count */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold">
              Comparing {products.length} of 4 products
            </p>

            <span className="text-xs text-gray-500">
              {4 - products.length} slots available
            </span>
          </div>

          {/* Comparison cards */}
          <div className="space-y-3">
            {products.map((product) => {
              const isCheapest =
                product.price === cheapestPrice;

              const key = `${product.productId}-${product.store}`;

              return (
                <div
                  key={key}
                  className={`bg-white border rounded-xl p-4 ${
                    isCheapest
                      ? "border-emerald-400"
                      : "border-gray-100"
                  }`}
                >
                  {/* Cheapest badge */}
                  {isCheapest && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 mb-3">
                      <TrendingDown size={15} />
                      Lowest Price
                    </div>
                  )}

                  {/* Product details */}
                  <div className="flex gap-3">
                    <div className="w-20 h-20 flex-shrink-0 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <ShoppingCart
                          size={28}
                          className="text-gray-300"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold line-clamp-2">
                        {product.title}
                      </h3>

                      <p className="text-xs text-gray-500 mt-2 capitalize">
                        {product.store}
                      </p>

                      <p className="text-lg font-bold text-gray-900 mt-2">
                        {formatPrice(product.price)}
                      </p>
                    </div>

                    <button
                      onClick={() => handleRemove(product)}
                      disabled={actionLoading === key}
                      title="Remove product"
                      className="text-gray-400 hover:text-red-500 self-start disabled:opacity-50"
                    >
                      {actionLoading === key ? (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <X size={18} />
                      )}
                    </button>
                  </div>

                  {/* Price difference */}
                  {cheapestPrice !== null && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Difference from lowest
                      </span>

                      <span
                        className={`text-sm font-semibold ${
                          isCheapest
                            ? "text-emerald-600"
                            : "text-red-500"
                        }`}
                      >
                        {isCheapest
                          ? "Best price"
                          : `+${formatPrice(
                              product.price - cheapestPrice
                            )}`}
                      </span>
                    </div>
                  )}

                  {/* Product link */}
                  <a
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center justify-center gap-2 w-full bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold py-2.5 rounded-lg"
                  >
                    View Product
                    <ExternalLink size={14} />
                  </a>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default Comparison;
