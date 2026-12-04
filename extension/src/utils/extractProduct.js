export function extractProduct() {
  const hostname = window.location.hostname;
  let product = {};

  // AMAZON
  if (hostname.includes("amazon")) {
    product = {
      title:
        document.querySelector("#productTitle")?.innerText?.trim(),

      price:
        document.querySelector(".a-price .a-offscreen")?.innerText?.trim(),

      image:
        document.querySelector("#landingImage")?.src ||
        document.querySelector("#imgBlkFront")?.src,
    };
  }

  // FLIPKART
  else if (hostname.includes("flipkart")) {
    product = {
      title:
        document.querySelector("h1")?.innerText?.trim(),

      price:
        document.querySelector(".Nx9bqj")?.innerText?.trim(),

      image:
        document.querySelector("img.DByuf4")?.src ||
        document.querySelector("img._53J4C-")?.src,
    };
  }

  // EBAY
  else if (hostname.includes("ebay")) {
    product = {
      title:
        document.querySelector("h1.x-item-title")?.innerText?.trim(),

      price:
        document.querySelector(".x-price-primary")?.innerText?.trim(),

      image:
        document.querySelector(".ux-image-carousel-item img")?.src,
    };
  }

  return {
    ...product,
    url: window.location.href,
    store: hostname,
  };
}