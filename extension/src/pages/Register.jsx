
import { useState } from "react";
import {
  UserRound,
  Mail,
  Lock,
  UserPlus,
  LoaderCircle,
} from "lucide-react";

import { registerUser } from "../services/authService";
import { saveAuthData } from "../services/authStorage";

function Register({ onRegisterSuccess, onShowLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const authData = await registerUser({
        name,
        email,
        password,
      });

      await saveAuthData(authData);

      onRegisterSuccess(authData.user);
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[360px] min-h-[500px] bg-gray-50 text-gray-900">
      <header className="bg-white border-b border-gray-100 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-xl">
            <UserPlus size={22} className="text-white" />
          </div>

          <div>
            <h1 className="text-lg font-bold">Cart Saver</h1>
            <p className="text-xs text-gray-500">
              Smart shopping assistant
            </p>
          </div>
        </div>
      </header>

      <section className="px-6 pt-7 pb-6">
        <h2 className="text-2xl font-bold">
          Create Account
        </h2>

        <p className="text-sm text-gray-500 mt-2">
          Join Cart Saver and shop smarter.
        </p>

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-semibold">
              Full Name
            </label>

            <div className="flex items-center gap-3 border border-gray-200 bg-white rounded-xl px-3 mt-2">
              <UserRound size={18} className="text-gray-400" />

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className="w-full py-3 outline-none text-sm bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold">
              Email Address
            </label>

            <div className="flex items-center gap-3 border border-gray-200 bg-white rounded-xl px-3 mt-2">
              <Mail size={18} className="text-gray-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full py-3 outline-none text-sm bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold">
              Password
            </label>

            <div className="flex items-center gap-3 border border-gray-200 bg-white rounded-xl px-3 mt-2">
              <Lock size={18} className="text-gray-400" />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                className="w-full py-3 outline-none text-sm bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold">
              Confirm Password
            </label>

            <div className="flex items-center gap-3 border border-gray-200 bg-white rounded-xl px-3 mt-2">
              <Lock size={18} className="text-gray-400" />

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                className="w-full py-3 outline-none text-sm bg-transparent"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-700 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-sm text-center text-gray-500 mt-6">
          Already have an account?{" "}
          <button
            onClick={onShowLogin}
            className="text-emerald-600 font-semibold hover:underline"
          >
            Login
          </button>
        </p>
      </section>
    </div>
  );
}

export default Register;
