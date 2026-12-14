import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { signIn, isAdmin, authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && isAdmin) {
      navigate("/admin", { replace: true });
    }
  }, [authLoading, isAdmin, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await signIn(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-zinc-700 border-t-white rounded-full animate-spin" />
      </main>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl border border-zinc-800 bg-zinc-900 mb-6">
            <LockKeyhole size={21} />
          </div>

          <p className="text-xs tracking-[0.35em] text-zinc-500 mb-3">
            ELJAY STUDIO
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome back.
          </h1>

          <p className="text-sm text-zinc-500 mt-3">
            Sign in to access your creative workspace.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border border-zinc-800 bg-zinc-950 rounded-2xl p-7 space-y-5"
        >
          <div>
            <label className="block text-sm text-zinc-300 mb-2">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-zinc-800 bg-[#09090b] px-4 py-3 text-sm outline-none transition focus:border-zinc-500 placeholder:text-zinc-700"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-300 mb-2">Password</label>

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-zinc-800 bg-[#09090b] px-4 py-3 text-sm outline-none transition focus:border-zinc-500 placeholder:text-zinc-700"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-white text-black py-3 text-sm font-semibold transition hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Sign in to workspace"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="text-center text-xs text-zinc-600 mt-8">
          ELJAY STUDIO © {new Date().getFullYear()}
        </p>
      </div>
    </main>
  );
}
