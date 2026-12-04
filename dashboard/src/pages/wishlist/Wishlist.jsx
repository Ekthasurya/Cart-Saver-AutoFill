
import { useEffect, useState } from "react";

import {
  Heart,
  Trash2,
  ExternalLink,
  Target,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  getWishlist,
  removeWishlistProduct,
  updateWishlistTargetPrice,
} from "../../services/wishlistService";

const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

const Wishlist = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getWishlist();

      setProducts(response.wishlist?.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load wishlist."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    if (!window.confirm("Remove this product from your wishlist?")) {
      return;
    }

    try {
      await removeWishlistProduct(productId);

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product.productId !== productId
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to remove product."
      );
    }
  };

  const handleUpdateTargetPrice = async (product) => {
    const input = window.prompt(
      "Enter your target price:",
      product.targetPrice ?? ""
    );

    if (input === null) return;

    if (input.trim() === "") {
      alert("Please enter a valid target price.");
      return;
    }

    const targetPrice = Number(input);

    if (!Number.isFinite(targetPrice) || targetPrice < 0) {
      alert("Please enter a valid target price.");
      return;
    }

    try {
      setUpdatingId(product.productId);

      await updateWishlistTargetPrice(
        product.productId,
        targetPrice
      );

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.productId === product.productId
            ? { ...item, targetPrice }
            : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update target price."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <LoaderCircle
          size={36}
          className="animate-spin text-blue-600"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Wishlist
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track your favorite products and target prices.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchWishlist}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Wishlist count */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-pink-50 p-3 text-pink-600">
            <Heart size={22} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Saved Products
            </p>

            <h2 className="text-2xl font-bold text-slate-900">
              {products.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {!error && products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Heart
            size={44}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            Your wishlist is empty
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Save products using your Chrome extension to see them here.
          </p>
        </div>
      ) : (
        /* Wishlist products */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.productId}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              {/* Product image */}
              <div className="flex h-48 items-center justify-center bg-slate-50 p-4">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Heart
                    size={40}
                    className="text-slate-300"
                  />
                )}
              </div>

              {/* Product details */}
              <div className="space-y-4 p-5">
                <div>
                  <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-600">
                    {product.store}
                  </span>

                  <h3 className="mt-3 line-clamp-2 font-semibold text-slate-800">
                    {product.title}
                  </h3>

                  <p className="mt-2 text-xl font-bold text-slate-900">
                    {formatPrice(product.price)}
                  </p>
                </div>

                {/* Target price */}
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500">
                        Target Price
                      </p>

                      <p className="mt-1 font-semibold text-slate-800">
                        {product.targetPrice !== null &&
                        product.targetPrice !== undefined
                          ? formatPrice(product.targetPrice)
                          : "Not set"}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={updatingId === product.productId}
                      onClick={() =>
                        handleUpdateTargetPrice(product)
                      }
                      className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                    >
                      {updatingId === product.productId ? (
                        <LoaderCircle
                          size={15}
                          className="animate-spin"
                        />
                      ) : (
                        <Target size={15} />
                      )}

                      Set Target
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <a
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <ExternalLink size={16} />
                    View Product
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      handleRemove(product.productId)
                    }
                    className="rounded-lg border border-red-200 px-3 text-red-500 transition hover:bg-red-50"
                    aria-label="Remove product"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
