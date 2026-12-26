import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import { resetPassword } from "../../services/authService";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [token, setToken] = useState(params.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await resetPassword(email, token, newPassword);
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f3f6f4] px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold">Reset password</h1>
        <p className="mt-1 text-sm text-slate-500">
          This feature is not complete yet. A reset email is not sent on the live app.
        </p>
        <div className="mt-6 space-y-4">
          <Alert>{error}</Alert>
          {done && <Alert tone="success">Password updated. You can sign in with the new password.</Alert>}
          <label className="block text-sm font-medium">Email<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={email} onChange={(event) => setEmail(event.target.value)} type="email" required /></label>
          <label className="block text-sm font-medium">Reset token<textarea className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={token} onChange={(event) => setToken(event.target.value)} required /></label>
          <label className="block text-sm font-medium">New password<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} type="password" minLength={6} required /></label>
          <button className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 font-semibold text-white" disabled={submitting} type="submit">
            {submitting ? "Saving..." : "Reset password"}
          </button>
          <Link className="block text-center text-sm text-emerald-800" to="/login">Back to login</Link>
        </div>
      </form>
    </div>
  );
}
