import { useState } from "react";
import { getErrorMessage } from "../../api/client";
import Alert from "../common/Alert";
import Modal from "../common/Modal";
import {
  createAvailability,
  deleteAvailability,
  getAvailability,
  updateAvailability,
} from "../../services/employeeService";

const emptyForm = {
  startDate: "",
  endDate: "",
  unavailableHoursPerWeek: 8,
  reason: "",
};

export default function AvailabilityPanel({ employee, periods, onChanged }) {
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  }

  function openEdit(period) {
    setEditing(period);
    setForm({
      startDate: period.startDate,
      endDate: period.endDate,
      unavailableHoursPerWeek: period.unavailableHoursPerWeek,
      reason: period.reason || "",
    });
    setError("");
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      startDate: form.startDate,
      endDate: form.endDate,
      unavailableHoursPerWeek: Number(form.unavailableHoursPerWeek),
      reason: form.reason.trim() || null,
    };

    try {
      if (editing) await updateAvailability(editing.id, payload);
      else await createAvailability(employee.id, payload);
      setOpen(false);
      const next = await getAvailability(employee.id);
      onChanged(next);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(period) {
    if (!window.confirm("Delete this unavailable period?")) return;
    try {
      await deleteAvailability(period.id);
      const next = await getAvailability(employee.id);
      onChanged(next);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Availability</h2>
          <p className="mt-1 text-sm text-slate-500">
            Unavailable hours reduce weekly capacity. Overlapping periods are summed and capped at {employee.weeklyCapacityHours}h.
          </p>
        </div>
        <button className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white" type="button" onClick={openCreate}>
          Add period
        </button>
      </div>
      <div className="mt-3">
        <Alert>{error}</Alert>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="py-2">From</th>
              <th>To</th>
              <th>Unavailable hours/week</th>
              <th>Reason</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {periods.map((period) => (
              <tr key={period.id} className="border-t border-slate-100">
                <td className="py-2">{period.startDate}</td>
                <td>{period.endDate}</td>
                <td>{period.unavailableHoursPerWeek}</td>
                <td>{period.reason || "—"}</td>
                <td className="text-right">
                  <button className="mr-3 text-emerald-800" type="button" onClick={() => openEdit(period)}>Edit</button>
                  <button className="text-rose-700" type="button" onClick={() => handleDelete(period)}>Delete</button>
                </td>
              </tr>
            ))}
            {periods.length === 0 && (
              <tr>
                <td className="py-4 text-slate-500" colSpan={5}>No unavailable periods.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {open && (
        <Modal title={editing ? "Edit unavailable period" : "Add unavailable period"} onClose={() => setOpen(false)}>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <Alert>{error}</Alert>
            <label className="block text-sm">
              From
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                type="date"
                required
                value={form.startDate}
                onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))}
              />
            </label>
            <label className="block text-sm">
              To
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                type="date"
                required
                value={form.endDate}
                onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))}
              />
            </label>
            <label className="block text-sm">
              Unavailable hours per week
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                type="number"
                min="0.01"
                max={employee.weeklyCapacityHours}
                step="0.01"
                required
                value={form.unavailableHoursPerWeek}
                onChange={(event) => setForm((current) => ({ ...current, unavailableHoursPerWeek: event.target.value }))}
              />
            </label>
            <label className="block text-sm">
              Reason
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                maxLength={255}
                value={form.reason}
                onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))}
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button className="rounded-xl border border-slate-200 px-4 py-2" type="button" onClick={() => setOpen(false)}>Cancel</button>
              <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
