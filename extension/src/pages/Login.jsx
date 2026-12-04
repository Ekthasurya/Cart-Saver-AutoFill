
import { useState } from "react";
import { Mail, Lock, LoaderCircle, LogIn } from "lucide-react";

import { loginUser } from "../services/authService";
import { saveAuthData } from "../services/authStorage";

function Login({ onLoginSuccess, onShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const authData = await loginUser({
        email,
        password,
      });

      await saveAuthData(authData);

      onLoginSuccess(authData.user);
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[360px] min-h-[500px] bg-gray-50 text-gray-900">
      <header className="bg-white border-b border-gray-100 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-xl">
            <LogIn size={22} className="text-white" />
          </div>

          <div>
            <h1 className="text-lg font-bold">Cart Saver</h1>
            <p className="text-xs text-gray-500">
              Smart shopping assistant
            </p>
          </div>
        </div>
      </header>

      <section className="px-6 pt-10">
        <h2 className="text-2xl font-bold">
          Welcome Back!
        </h2>

        <p className="text-sm text-gray-500 mt-2">
          Login to sync your shopping experience.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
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
                placeholder="Enter your password"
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
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        <p className="text-sm text-center text-gray-500 mt-7">
          Don't have an account?{" "}
          <button
            onClick={onShowRegister}
            className="text-emerald-600 font-semibold hover:underline"
          >
            Register
          </button>
        </p>
      </section>
    </div>
  );
}

export default Login;
