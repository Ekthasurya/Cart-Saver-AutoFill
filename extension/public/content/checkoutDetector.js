
(() => {
  // Prevent duplicate initialization
  if (window.checkoutDetectorInitialized) return;
  window.checkoutDetectorInitialized = true;

  // Checkout field selectors
  const fieldSelectors = {
    name: [
      'input[autocomplete="name"]',
      'input[name*="name" i]',
      'input[id*="name" i]',
      'input[placeholder*="name" i]',
      'input[id*="FullName" i]',
    ],

    email: [
      'input[type="email"]',
      'input[autocomplete="email"]',
      'input[name*="email" i]',
      'input[id*="email" i]',
    ],

    phone: [
      'input[type="tel"]',
      'input[autocomplete="tel"]',
      'input[name*="phone" i]',
      'input[name*="mobile" i]',
      'input[id*="phone" i]',
    ],

    addressLine1: [
      'input[autocomplete="address-line1"]',
      'input[name*="address" i]',
      'input[id*="address" i]',
      'input[placeholder*="address" i]',
    ],

    addressLine2: [
      'input[autocomplete="address-line2"]',
    ],

    city: [
      'input[autocomplete="address-level2"]',
      'input[name*="city" i]',
      'input[id*="city" i]',
    ],

    state: [
      'input[autocomplete="address-level1"]',
      'input[name*="state" i]',
      'input[id*="state" i]',
    ],

    postalCode: [
      'input[autocomplete="postal-code"]',
      'input[name*="postal" i]',
      'input[name*="pincode" i]',
      'input[name*="zip" i]',
      'input[id*="postal" i]',
    ],

    country: [
      'input[autocomplete="country-name"]',
      'select[autocomplete="country"]',
      'input[name*="country" i]',
    ],
  };

  // Find a visible, editable field
  const getFieldElement = (field) => {
    const selectors = fieldSelectors[field] || [];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);

      for (const element of elements) {
        if (
          !element.disabled &&
          !element.readOnly &&
          element.getClientRects().length > 0
        ) {
          return element;
        }
      }
    }

    return null;
  };

  // Detect available checkout fields
  const detectCheckoutFields = () => {
    const detectedFields = {};

    Object.keys(fieldSelectors).forEach((field) => {
      detectedFields[field] = Boolean(
        getFieldElement(field)
      );
    });

    return detectedFields;
  };

  // Send detection results to background service worker
  let lastDetection = "";

  const sendDetectionResult = () => {
    const fields = detectCheckoutFields();

    const detection = {
      fields,
      store: window.location.hostname,
    };

    const currentDetection = JSON.stringify(detection);

    // Avoid sending duplicate results
    if (currentDetection === lastDetection) return;

    lastDetection = currentDetection;

    chrome.runtime.sendMessage({
      type: "CHECKOUT_FIELDS_DETECTED",
      ...detection,
    }).catch((error) => {
      console.warn(
        "Cart Saver: Detection message failed.",
        error
      );
    });
  };

  // Set input values using the native browser setter
  const setFieldValue = (element, value) => {
    if (!element || value === undefined || value === null) {
      return false;
    }

    const stringValue = String(value).trim();

    if (!stringValue) return false;

    const prototype =
      element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : element instanceof HTMLSelectElement
          ? HTMLSelectElement.prototype
          : HTMLInputElement.prototype;

    const descriptor = Object.getOwnPropertyDescriptor(
      prototype,
      "value"
    );

    if (descriptor?.set) {
      descriptor.set.call(element, stringValue);
    } else {
      element.value = stringValue;
    }

    element.dispatchEvent(
      new Event("input", { bubbles: true })
    );

    element.dispatchEvent(
      new Event("change", { bubbles: true })
    );

    return true;
  };

  // Fill checkout fields with the supplied profile
  const autofillCheckout = (profile) => {
    if (!profile) {
      return {
        success: false,
        message: "Profile information is missing.",
        filledFields: [],
      };
    }

    const address = profile.address || {};

    const profileData = {
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    };

    const filledFields = [];

    Object.entries(profileData).forEach(([field, value]) => {
      if (!value) return;

      const element = getFieldElement(field);

      if (element && setFieldValue(element, value)) {
        filledFields.push(field);
      }
    });

    return {
      success: filledFields.length > 0,
      message:
        filledFields.length > 0
          ? "Checkout fields filled successfully."
          : "No matching checkout fields found.",
      filledFields,
    };
  };

  // Listen for autofill requests from the extension popup
  chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {
      if (message.type === "AUTOFILL_CHECKOUT") {
        const result = autofillCheckout(message.profile);

        sendResponse(result);
      }

      return true;
    }
  );

  // Initial detection
  sendDetectionResult();

  // Observe dynamically added checkout fields
  const observer = new MutationObserver(() => {
    sendDetectionResult();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  console.log(
    "Cart Saver: Checkout detection and autofill initialized."
  );
})();
