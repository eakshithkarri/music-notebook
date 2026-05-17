import React, { useState } from "react";
import { Guitar, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { supabase } from "./supabaseClient";

export default function AuthPage() {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage("Account created! You can now sign in.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(mode === "signin" ? "signup" : "signin");
    setError("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-void text-ghost rose-vein-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Guitar className="w-8 h-8 text-crimson-light" />
            <h1 className="text-2xl font-serif font-bold text-ghost tracking-widest uppercase">
              ✦ My Music Notebook ✦
            </h1>
          </div>
          <p className="text-mist text-sm">Your personal tab &amp; performance notebook.</p>
        </div>

        {/* Card */}
        <div className="bg-surface border border-vine/60 rounded-2xl p-8 gothic-card space-y-6">
          <h2 className="text-xl font-serif font-semibold text-ghost text-center">
            {mode === "signin" ? "Welcome Back" : "Join the Notebook"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs text-mist uppercase tracking-widest mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mist" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface-3 border border-vine/60 focus:border-crimson outline-none rounded-lg pl-10 pr-4 py-2.5 text-ghost placeholder-mist/50 transition"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs text-mist uppercase tracking-widest mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mist" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-3 border border-vine/60 focus:border-crimson outline-none rounded-lg pl-10 pr-10 py-2.5 text-ghost placeholder-mist/50 transition"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-mist hover:text-ghost transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {mode === "signup" && (
                <p className="text-xs text-mist/60 mt-1">Minimum 6 characters</p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="text-petal text-sm bg-crimson/10 border border-crimson/30 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            {/* Success */}
            {message && (
              <div className="text-sm bg-vine/10 border border-vine/30 rounded-lg px-3 py-2" style={{ color: "#7aad6e" }}>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-crimson hover:bg-crimson-light text-ghost font-semibold py-3 rounded-xl transition disabled:opacity-50 font-serif tracking-wider mt-2"
            >
              {loading ? "Please wait…" : mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="vine-divider" />

          <p className="text-center text-mist text-sm">
            {mode === "signin" ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={switchMode}
              className="text-gold hover:text-gold/80 transition font-medium"
            >
              {mode === "signin" ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
