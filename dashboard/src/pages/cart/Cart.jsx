import { useEffect, useMemo, useState } from "react";

import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ExternalLink,
  RefreshCw,
  LoaderCircle,
  ShoppingBag,
  Store,
} from "lucide-react";

import {
  getCart,
  removeCartProduct,
  updateCartProductQuantity,
  clearCart,
} from "../../services/cartService";

const formatPrice = (price) => {
  if (!price) return "Price unavailable";

  const numericPrice = Number(
    String(price).replace(/[^\d.]/g, "")
  );

  if (!Number.isFinite(numericPrice)) return price;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(numericPrice);
};

const Cart = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCart();

      setProducts(response.cart || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load cart."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleQuantityChange = async (product, quantity) => {
    if (quantity < 1) return;

    try {
      setUpdatingId(product.id);
      setError("");

      const response = await updateCartProductQuantity(
        product.id,
        quantity
      );

      setProducts(response.cart || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update quantity."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (productId) => {
    try {
      setUpdatingId(productId);
      setError("");

      const response = await removeCartProduct(productId);

      setProducts(response.cart || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to remove product."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClearCart = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear your entire cart?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");

      const response = await clearCart();

      setProducts(response.cart || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to clear cart."
      );
    } finally {
      setLoading(false);
    }
  };

  const cartTotal = useMemo(() => {
    return products.reduce((total, product) => {
      const price = Number(
        String(product.price || "").replace(/[^\d.]/g, "")
      );

      return (
        total +
        (Number.isFinite(price) ? price : 0) *
          (Number(product.quantity) || 1)
      );
    }, 0);
  }, [products]);

  const groupedProducts = useMemo(() => {
    return products.reduce((groups, product) => {
      const store = product.store || "Other";

      if (!groups[store]) {
        groups[store] = [];
      }

      groups[store].push(product);

      return groups;
    }, {});
  }, [products]);

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Universal Cart
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage products collected from different shopping websites.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchCart}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          {products.length > 0 && (
            <button
              onClick={handleClearCart}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
            >
              <Trash2 size={17} />
              Clear Cart
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-72 items-center justify-center">
          <LoaderCircle
            size={32}
            className="animate-spin text-blue-600"
          />
        </div>
      ) : products.length === 0 ? (
        /* Empty cart */
        <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
            <ShoppingCart size={35} className="text-blue-600" />
          </div>

          <h2 className="mt-5 text-xl font-semibold text-slate-900">
            Your cart is empty
          </h2>

          <p className="mt-2 max-w-md text-sm text-slate-500">
            Browse Amazon, Flipkart or eBay and save products using
            your Cart Saver extension.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Product list */}
          <div className="space-y-6 xl:col-span-2">
            {Object.entries(groupedProducts).map(
              ([store, storeProducts]) => (
                <section
                  key={store}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
                    <Store size={19} className="text-blue-600" />

                    <h2 className="font-semibold capitalize text-slate-800">
                      {store}
                    </h2>

                    <span className="text-xs text-slate-400">
                      ({storeProducts.length} products)
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {storeProducts.map((product) => {
                      const isUpdating =
                        updatingId === product.id;

                      return (
                        <div
                          key={product.id}
                          className="flex flex-col gap-4 p-5 sm:flex-row"
                        >
                          {/* Image */}
                          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.title}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <ShoppingBag
                                size={32}
                                className="text-slate-300"
                              />
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                            <div>
                              <h3 className="line-clamp-2 font-semibold text-slate-800">
                                {product.title}
                              </h3>

                              <p className="mt-2 text-sm font-semibold text-blue-600">
                                {formatPrice(product.price)}
                              </p>

                              <a
                                href={product.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-600"
                              >
                                View product
                                <ExternalLink size={13} />
                              </a>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              {/* Quantity */}
                              <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-2 py-1">
                                <button
                                  onClick={() =>
                                    handleQuantityChange(
                                      product,
                                      Number(product.quantity) - 1
                                    )
                                  }
                                  disabled={
                                    isUpdating ||
                                    Number(product.quantity) <= 1
                                  }
                                  className="p-1 text-slate-600 hover:text-blue-600 disabled:opacity-30"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus size={16} />
                                </button>

                                <span className="min-w-5 text-center text-sm font-semibold">
                                  {product.quantity}
                                </span>

                                <button
                                  onClick={() =>
                                    handleQuantityChange(
                                      product,
                                      Number(product.quantity) + 1
                                    )
                                  }
                                  disabled={isUpdating}
                                  className="p-1 text-slate-600 hover:text-blue-600 disabled:opacity-30"
                                  aria-label="Increase quantity"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>

                              {/* Remove */}
                              <button
                                onClick={() =>
                                  handleRemove(product.id)
                                }
                                disabled={isUpdating}
                                className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-700 disabled:opacity-50"
                              >
                                {isUpdating ? (
                                  <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={16} />
                                )}

                                Remove
                              </button>
                            </div>
                          </div>

                          {/* Subtotal */}
                          <div className="text-right sm:min-w-28">
                            <p className="text-xs text-slate-400">
                              Subtotal
                            </p>

                            <p className="mt-1 font-bold text-slate-900">
                              {formatPrice(
                                Number(
                                  String(product.price || "").replace(
                                    /[^\d.]/g,
                                    ""
                                  )
                                ) *
                                  (Number(product.quantity) || 1)
                              )}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )
            )}
          </div>

          {/* Cart summary */}
          <div className="h-fit rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Cart Summary
            </h2>

            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Total products</span>
                <span className="font-medium text-slate-900">
                  {products.length}
                </span>
              </div>

              <div className="flex justify-between text-sm text-slate-600">
                <span>Total quantity</span>
                <span className="font-medium text-slate-900">
                  {products.reduce(
                    (total, product) =>
                      total + (Number(product.quantity) || 1),
                    0
                  )}
                </span>
              </div>

              <div className="flex justify-between text-sm text-slate-600">
                <span>Stores</span>
                <span className="font-medium capitalize text-slate-900">
                  {Object.keys(groupedProducts).length}
                </span>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    Estimated Total
                  </span>

                  <span className="text-xl font-bold text-blue-600">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-5 text-slate-400">
                Estimated total based on saved product prices. Prices
                may change on shopping websites.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;