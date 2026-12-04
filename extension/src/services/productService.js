
export const detectProduct = async () => {
  const tabs = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  const activeTab = tabs[0];

  if (!activeTab?.id || !activeTab.url) {
    throw new Error("Unable to access the active tab.");
  }

  const hostname = new URL(activeTab.url).hostname.toLowerCase();

  let store = "";

  if (hostname.includes("amazon")) {
    store = "amazon";
  } else if (hostname.includes("flipkart")) {
    store = "flipkart";
  } else if (hostname.includes("ebay")) {
    store = "ebay";
  } else {
    throw new Error("This website is not supported yet.");
  }

  const results = await chrome.scripting.executeScript({
    target: {
      tabId: activeTab.id,
    },

    func: () => {
      // Get text from selectors.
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

      // Get metadata.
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

      // Get structured product data.
      const getStructuredProduct = () => {
        const scripts = document.querySelectorAll(
          'script[type="application/ld+json"]'
        );

        const findProduct = (data) => {
          if (!data) return null;

          if (Array.isArray(data)) {
            for (const item of data) {
              const found = findProduct(item);
              if (found) return found;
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

          if (data.mainEntity) {
            return findProduct(data.mainEntity);
          }

          return null;
        };

        for (const script of scripts) {
          try {
            const data = JSON.parse(script.textContent);
            const product = findProduct(data);

            if (product) return product;
          } catch {
            // Ignore invalid JSON-LD.
          }
        }

        return null;
      };

      const structuredProduct = getStructuredProduct();

      const structuredOffer = Array.isArray(
        structuredProduct?.offers
      )
        ? structuredProduct.offers[0]
        : structuredProduct?.offers;

      // Product title.
      const title =
        getText([
          "#productTitle",
          "h1.x-item-title__mainTitle",
          "h1.x-item-title",
          "h1.VU-ZEz",
          "h1._6EBuvT",
          "h1[data-automation-id='product-title']",
          "h1",
        ]) ||
        getMeta([
          'meta[property="og:title"]',
          'meta[name="twitter:title"]',
        ]) ||
        structuredProduct?.name ||
        "";

      // Product price.
      const getProductPrice = () => {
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
              return value.trim();
            }
          }
        }

        const metaPrice = getMeta([
          'meta[property="product:price:amount"]',
          'meta[property="og:price:amount"]',
          'meta[itemprop="price"]',
        ]);

        if (metaPrice) return metaPrice;

        const structuredPrice =
          structuredOffer?.price ??
          structuredOffer?.lowPrice;

        return structuredPrice != null
          ? String(structuredPrice)
          : "";
      };

      // Product image.
      const getProductImage = () => {
        const selectors = [
          // Amazon
          "#landingImage",
          "#imgBlkFront",
          "#main-image-container img",
          "#imageBlock img",

          // Flipkart
          "img.DByuf4",
          "img._53J4C-",
          "img._396cs4",
          "img.q6DClP",

          // eBay
          ".ux-image-carousel-item img",
          ".ux-image-grid img",
          ".x-photos img",
          "#icImg",

          // General
          "img[itemprop='image']",
          "img[data-old-hires]",
          "img#main-image",
        ];

        const extractImageUrl = (element) => {
          if (!element) return "";

          const candidates = [
            element.getAttribute("data-old-hires"),
            element.getAttribute("data-src"),
            element.getAttribute("data-lazy-src"),
            element.getAttribute("data-original"),
            element.getAttribute("src"),
            element.currentSrc,
          ];

          for (const candidate of candidates) {
            if (!candidate) continue;

            if (candidate.startsWith("http")) {
              return candidate;
            }

            if (candidate.startsWith("//")) {
              return `https:${candidate}`;
            }
          }

          // Amazon dynamic image data.
          const dynamicImage = element.getAttribute(
            "data-a-dynamic-image"
          );

          if (dynamicImage) {
            try {
              const parsed = JSON.parse(dynamicImage);
              const images = Object.keys(parsed);

              if (images.length) return images[0];
            } catch {
              // Ignore invalid image data.
            }
          }

          // Check srcset.
          const srcset =
            element.getAttribute("srcset") ||
            element.getAttribute("data-srcset");

          if (srcset) {
            const firstImage = srcset
              .split(",")
              .map((item) => item.trim().split(/\s+/)[0])
              .filter(Boolean)
              .pop();

            if (firstImage?.startsWith("http")) {
              return firstImage;
            }

            if (firstImage?.startsWith("//")) {
              return `https:${firstImage}`;
            }
          }

          return "";
        };

        for (const selector of selectors) {
          const elements = document.querySelectorAll(selector);

          for (const element of elements) {
            const image = extractImageUrl(element);

            if (
              image &&
              !image.startsWith("data:image")
            ) {
              return image;
            }
          }
        }

        // Try Open Graph and Twitter metadata.
        const metaImage = getMeta([
          'meta[property="og:image"]',
          'meta[name="twitter:image"]',
        ]);

        if (metaImage) return metaImage;

        // Structured product image.
        const structuredImage = Array.isArray(
          structuredProduct?.image
        )
          ? structuredProduct.image[0]
          : structuredProduct?.image;

        if (typeof structuredImage === "string") {
          return structuredImage;
        }

        if (structuredImage?.url) {
          return structuredImage.url;
        }

        return "";
      };

      const price = getProductPrice();
      const image = getProductImage();

      return {
        title: title.trim(),
        price: String(price).trim(),
        image,
        url: window.location.href,
      };
    },
  });

  const product = results[0]?.result;

  if (!product?.title) {
    throw new Error(
      "Product title could not be detected."
    );
  }

  if (!product?.price) {
    throw new Error(
      "Product detected, but its price could not be found."
    );
  }

  return {
    ...product,
    productId: product.url,
    store,
  };
};
