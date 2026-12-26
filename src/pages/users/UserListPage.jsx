import { useEffect, useState } from "react";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import { useAuth } from "../../context/useAuth";
import { createUser, getUsers, resetUserPassword, updateUser } from "../../services/userService";

const emptyForm = { fullName: "", email: "", password: "", role: "Manager" };

export default function UserListPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [data, setData] = useState({ items: [], totalPages: 1 });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState("");

  async function load(nextPage = page) {
    try {
      const result = await getUsers({
        page: nextPage,
        size: 10,
        role: role || undefined,
        status: status || undefined,
      });
      setError("");
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    let active = true;

    getUsers({
      page,
      size: 10,
      role: role || undefined,
      status: status || undefined,
    })
      .then((result) => {
        if (!active) return;
        setError("");
        setData(result);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, [page]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(account) {
    setEditing(account);
    setForm({ fullName: account.fullName, email: account.email, password: "", role: account.role });
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      if (editing) {
        await updateUser(editing.id, { fullName: form.fullName, role: form.role, status: editing.status });
      } else {
        await createUser(form);
      }
      setOpen(false);
      setMessage(editing ? "User updated." : "User created.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function toggleStatus(account) {
    try {
      await updateUser(account.id, {
        fullName: account.fullName,
        role: account.role,
        status: account.status === "Active" ? "Inactive" : "Active",
      });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleReset(event) {
    event.preventDefault();
    try {
      await resetUserPassword(resetTarget.id, newPassword);
      setResetTarget(null);
      setNewPassword("");
      setMessage("Password reset.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Users</h1>
          <p className="text-sm text-slate-500">Admin accounts that can sign in. Employees are not login accounts.</p>
        </div>
        <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="button" onClick={openCreate}>Add user</button>
      </div>
      <Alert>{error}</Alert>
      {message && <Alert tone="success">{message}</Alert>}
      <div className="flex flex-wrap gap-2">
        <select className="rounded-xl border border-slate-200 px-3 py-2" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">All roles</option>
          <option>Manager</option>
          <option>Admin</option>
        </select>
        <select className="rounded-xl border border-slate-200 px-3 py-2" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <button className="rounded-xl border border-slate-200 px-4 py-2" type="button" onClick={() => { setPage(1); load(1); }}>Filter</button>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {data.items.map((account) => (
              <tr key={account.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{account.fullName}{account.id === user.id ? " (you)" : ""}</td>
                <td className="px-4 py-3">{account.email}</td>
                <td className="px-4 py-3">{account.role}</td>
                <td className="px-4 py-3"><StatusBadge value={account.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button className="mr-3 text-emerald-800" type="button" onClick={() => openEdit(account)}>Edit</button>
                  <button className="mr-3 text-slate-700" type="button" onClick={() => toggleStatus(account)}>
                    {account.status === "Active" ? "Deactivate" : "Activate"}
                  </button>
                  <button className="text-rose-700" type="button" onClick={() => setResetTarget(account)}>Reset password</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
      {open && (
        <Modal title={editing ? "Edit user" : "Add user"} onClose={() => setOpen(false)}>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <label className="block text-sm">Full name<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required /></label>
            {!editing && <label className="block text-sm">Email<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>}
            {!editing && <label className="block text-sm">Password<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="password" minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label>}
            <label className="block text-sm">Role
              <select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                <option>Manager</option>
                <option>Admin</option>
              </select>
            </label>
            <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Save</button>
          </form>
        </Modal>
      )}
      {resetTarget && (
        <Modal title={`Reset password for ${resetTarget.fullName}`} onClose={() => setResetTarget(null)}>
          <form className="space-y-3" onSubmit={handleReset}>
            <label className="block text-sm">New password<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="password" minLength={6} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
            <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Reset</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
