
(() => {
  // Prevent duplicate initialization.
  if (window.priceExtractorInitialized) return;
  window.priceExtractorInitialized = true;

  const getText = (selectors) => {
    for (const selector of selectors) {
      const element = document.querySelector(selector);

      const value =
        element?.innerText?.trim() ||
        element?.textContent?.trim();

      if (value) return value;
    }

    return "";
  };

  const getMeta = (selectors) => {
    for (const selector of selectors) {
      const value = document
        .querySelector(selector)
        ?.getAttribute("content")
        ?.trim();

      if (value) return value;
    }

    return "";
  };

  // Find product information from structured data.
  const getStructuredProduct = () => {
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]'
    );

    const findProduct = (data) => {
      if (!data) return null;

      if (Array.isArray(data)) {
        for (const item of data) {
          const result = findProduct(item);
          if (result) return result;
        }
      }

      if (typeof data !== "object") return null;

      const type = data["@type"];

      if (
        type === "Product" ||
        (Array.isArray(type) && type.includes("Product"))
      ) {
        return data;
      }

      if (data["@graph"]) {
        return findProduct(data["@graph"]);
      }

      return null;
    };

    for (const script of scripts) {
      try {
        const product = findProduct(
          JSON.parse(script.textContent)
        );

        if (product) return product;
      } catch {
        // Ignore invalid structured data.
      }
    }

    return null;
  };

  const extractPrice = () => {
    const selectors = [
      // Amazon
      "#corePriceDisplay_desktop_feature_div .a-offscreen",
      "#corePrice_feature_div .a-offscreen",
      "#price_inside_buybox",
      "#priceblock_ourprice",
      "#priceblock_dealprice",
      ".a-price .a-offscreen",

      // Flipkart
      ".Nx9bqj",
      "._30jeq3",
      ".CEmiEU",
      "._25b18c",

      // eBay
      ".x-price-primary .ux-textspans",
      ".x-price-primary",
      ".hl-item-price",

      // General
      "[itemprop='price']",
      "[data-testid='price']",
    ];

    let priceText = "";

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);

      for (const element of elements) {
        const value =
          element.getAttribute("content") ||
          element.getAttribute("data-price") ||
          element.innerText ||
          element.textContent ||
          "";

        if (value.trim() && /\d/.test(value)) {
          priceText = value.trim();
          break;
        }
      }

      if (priceText) break;
    }

    if (!priceText) {
      priceText = getMeta([
        'meta[property="product:price:amount"]',
        'meta[property="og:price:amount"]',
        'meta[itemprop="price"]',
      ]);
    }

    if (!priceText) {
      const product = getStructuredProduct();
      const offer = Array.isArray(product?.offers)
        ? product.offers[0]
        : product?.offers;

      priceText = String(
        offer?.price ?? offer?.lowPrice ?? ""
      );
    }

    if (!priceText) return null;

    // Convert displayed price into a numeric value.
    const normalizedPrice = priceText
      .replace(/,/g, "")
      .replace(/[^\d.]/g, "");

    const price = Number(normalizedPrice);

    return Number.isFinite(price) && price >= 0
      ? price
      : null;
  };

  const extractProduct = () => {
    const structuredProduct = getStructuredProduct();

    const title =
      getText([
        "#productTitle",
        "h1.x-item-title__mainTitle",
        "h1.x-item-title",
        "h1.VU-ZEz",
        "h1._6EBuvT",
        "h1",
      ]) ||
      getMeta([
        'meta[property="og:title"]',
        'meta[name="twitter:title"]',
      ]) ||
      structuredProduct?.name ||
      document.title;

    const price = extractPrice();

    const hostname = window.location.hostname.toLowerCase();

    let store = "";

    if (hostname.includes("amazon")) {
      store = "amazon";
    } else if (hostname.includes("flipkart")) {
      store = "flipkart";
    } else if (hostname.includes("ebay")) {
      store = "ebay";
    }

    if (!title || price === null || !store) {
      return {
        success: false,
        message: "Product title or price could not be detected.",
      };
    }

    return {
      success: true,
      product: {
        productId: window.location.href,
        title: title.trim(),
        store,
        url: window.location.href,
        price,
      },
    };
  };

  // Respond to background price extraction requests.
  chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {
      if (message.type === "EXTRACT_PRODUCT_PRICE") {
        sendResponse(extractProduct());
      }

      return true;
    }
  );

  console.log("Cart Saver: Price extractor initialized.");
})();
