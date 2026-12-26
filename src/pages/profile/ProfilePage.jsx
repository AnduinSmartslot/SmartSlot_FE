import { useState } from "react";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import { useAuth } from "../../context/useAuth";
import { changePassword } from "../../services/authService";

export default function ProfilePage() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Password changed.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Profile</h1>
        <p className="text-sm text-slate-500">{user.email} · {user.role}</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Change password</h2>
        <Alert>{error}</Alert>
        {message && <Alert tone="success">{message}</Alert>}
        <label className="block text-sm font-medium">Current password<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
        <label className="block text-sm font-medium">New password<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="password" minLength={6} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
        <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" disabled={submitting} type="submit">
          {submitting ? "Saving..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
