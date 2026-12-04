
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  LoaderCircle,
  CheckCircle,
} from "lucide-react";

import {
  getAutofillProfile,
  updateAutofillProfile,
} from "../services/authService";

function AutofillProfile({ token, onBack }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: {
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
    },
  });

  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load saved profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getAutofillProfile(token);

        setFormData({
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          address: {
            addressLine1: profile.address?.addressLine1 || "",
            addressLine2: profile.address?.addressLine2 || "",
            city: profile.address?.city || "",
            state: profile.address?.state || "",
            postalCode: profile.address?.postalCode || "",
            country: profile.address?.country || "",
          },
        });
      } catch (err) {
        setError(err.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [token]);

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "phone") {
      setFormData((prev) => ({
        ...prev,
        phone: value,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        address: {
          ...prev.address,
          [name]: value,
        },
      }));
    }

    setMessage("");
    setError("");
  };

  // Save profile
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaveLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await updateAutofillProfile(
        {
          phone: formData.phone,
          address: formData.address,
        },
        token
      );

      setMessage(
        response.message || "Profile saved successfully!"
      );
    } catch (err) {
      setError(err.message || "Failed to save profile.");
    } finally {
      setSaveLoading(false);
    }
  };

  const inputClass =
    "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  if (loading) {
    return (
      <div className="w-[360px] min-h-[500px] flex flex-col items-center justify-center bg-gray-50">
        <LoaderCircle
          size={30}
          className="text-emerald-600 animate-spin"
        />
        <p className="text-sm text-gray-500 mt-3">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="w-[360px] min-h-[500px] bg-gray-50 text-gray-900">
      <header className="bg-white border-b border-gray-100 px-5 py-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600 mb-4"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 text-emerald-600 p-2 rounded-xl">
            <MapPin size={22} />
          </div>

          <div>
            <h1 className="text-lg font-bold">
              Smart Autofill
            </h1>
            <p className="text-xs text-gray-500">
              Manage your shopping details
            </p>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="px-5 py-5 space-y-5">
        <section>
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <User size={17} className="text-emerald-600" />
            Personal Details
          </h2>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-600">
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                readOnly
                className={`${inputClass} bg-gray-100 mt-1`}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                <Mail size={13} />
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                readOnly
                className={`${inputClass} bg-gray-100 mt-1`}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                <Phone size={13} />
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className={`${inputClass} mt-1`}
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <MapPin size={17} className="text-emerald-600" />
            Shipping Address
          </h2>

          <div className="space-y-3">
            {[
              ["addressLine1", "Address Line 1"],
              ["addressLine2", "Address Line 2 (Optional)"],
              ["city", "City"],
              ["state", "State"],
              ["postalCode", "PIN Code"],
              ["country", "Country"],
            ].map(([name, placeholder]) => (
              <input
                key={name}
                type="text"
                name={name}
                value={formData.address[name]}
                onChange={handleChange}
                placeholder={placeholder}
                className={inputClass}
              />
            ))}
          </div>
        </section>

        {error && (
          <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">
            {error}
          </p>
        )}

        {message && (
          <p className="bg-emerald-50 text-emerald-700 text-sm p-3 rounded-lg flex items-center gap-2">
            <CheckCircle size={17} />
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saveLoading}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-60"
        >
          {saveLoading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Saving Profile...
            </>
          ) : (
            <>
              <Save size={18} />
              Save Profile
            </>
          )}
        </button>

        <p className="text-xs text-gray-400 text-center">
          Your details are saved securely to your account.
        </p>
      </form>
    </div>
  );
}

export default AutofillProfile;
