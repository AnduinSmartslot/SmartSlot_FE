import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import { forgotPassword } from "../../services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      setResult(await forgotPassword(email));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f3f6f4] px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold">Forgot password</h1>
        <p className="mt-1 text-sm text-slate-500">
          This feature is not complete yet. The live app does not send a reset email, and a reset token is not returned.
        </p>
        <div className="mt-6 space-y-4">
          <Alert>{error}</Alert>
          {result && <Alert tone="success">{result.message}</Alert>}
          {result?.resetToken && (
            <div className="rounded-xl bg-slate-50 p-3 text-sm">
              <p className="font-medium">Reset token</p>
              <p className="mt-1 break-all">{result.resetToken}</p>
              <Link className="mt-3 inline-block text-emerald-800" to={`/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(result.resetToken)}`}>
                Continue to reset
              </Link>
            </div>
          )}
          <label className="block text-sm font-medium">
            Email
            <input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
          </label>
          <button className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 font-semibold text-white" disabled={submitting} type="submit">
            {submitting ? "Sending..." : "Request reset"}
          </button>
          <Link className="block text-center text-sm text-emerald-800" to="/login">Back to login</Link>
        </div>
      </form>
    </div>
  );
}
