import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import { useAuth } from "../../context/useAuth";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("manager@smartslot.local");
  const [password, setPassword] = useState("test123");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "Login failed."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#10231c] lg:grid-cols-2">
      <section className="hidden flex-col justify-between p-12 text-white lg:flex">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-emerald-200">SmartSlot</p>
          <h1 className="mt-6 max-w-md text-5xl font-semibold leading-tight">Right people, right skills, right time.</h1>
        </div>
        <p className="max-w-sm text-emerald-100">Plan project teams from employee skills, availability, and workload.</p>
      </section>
      <section className="grid place-items-center bg-[#f3f6f4] px-6">
        <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Use a Manager or Admin account. The live demo opens as Manager automatically.</p>
          <div className="mt-6 space-y-4">
            <Alert>{error}</Alert>
            <label className="block text-sm font-medium">
              Email
              <input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
            </label>
            <button className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 font-semibold text-white disabled:opacity-60" disabled={submitting} type="submit">
              {submitting ? "Signing in..." : "Sign in"}
            </button>
            <Link className="block text-center text-sm text-emerald-800" to="/forgot-password">Forgot password</Link>
          </div>
        </form>
      </section>
    </div>
  );
}
