import { useEffect, useState } from "react";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import { useAuth } from "../../context/useAuth";
import { createSkill, deleteSkill, getSkills, updateSkill } from "../../services/skillService";

const emptyForm = { name: "", category: "", description: "" };

export default function SkillListPage() {
  const { user } = useAuth();
  const canEdit = user.role === "Admin";
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], totalPages: 1 });
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load(nextPage = page) {
    try {
      const result = await getSkills({ page: nextPage, size: 10, category: category || undefined });
      setError("");
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    let active = true;

    getSkills({ page, size: 10, category: category || undefined })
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

  function openEdit(skill) {
    setEditing(skill);
    setForm({ name: skill.name, category: skill.category, description: skill.description || "" });
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const payload = { ...form, description: form.description || null };
      if (editing) await updateSkill(editing.id, payload);
      else await createSkill(payload);
      setOpen(false);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(skill) {
    if (!window.confirm(`Delete skill ${skill.name}?`)) return;
    try {
      await deleteSkill(skill.id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Skills</h1>
          <p className="text-sm text-slate-500">{canEdit ? "Admin can maintain the skill catalog." : "Managers can view skills used in requirements."}</p>
        </div>
        {canEdit && <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="button" onClick={openCreate}>Add skill</button>}
      </div>
      <Alert>{error}</Alert>
      <div className="flex gap-2">
        <input className="rounded-xl border border-slate-200 px-3 py-2" placeholder="Category" value={category} onChange={(event) => setCategory(event.target.value)} />
        <button className="rounded-xl border border-slate-200 px-4 py-2" type="button" onClick={() => { setPage(1); load(1); }}>Filter</button>
      </div>
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Description</th>{canEdit && <th className="px-4 py-3" />}</tr>
          </thead>
          <tbody>
            {data.items.map((skill) => (
              <tr key={skill.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{skill.name}</td>
                <td className="px-4 py-3">{skill.category}</td>
                <td className="px-4 py-3 text-slate-500">{skill.description || "—"}</td>
                {canEdit && (
                  <td className="px-4 py-3 text-right">
                    <button className="mr-3 text-emerald-800" type="button" onClick={() => openEdit(skill)}>Edit</button>
                    <button className="text-rose-700" type="button" onClick={() => handleDelete(skill)}>Delete</button>
                  </td>
                )}
              </tr>
            ))}
            {data.items.length === 0 && <tr><td className="px-4 py-8 text-slate-500" colSpan={4}>No skills found.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
      {open && (
        <Modal title={editing ? "Edit skill" : "Add skill"} onClose={() => setOpen(false)}>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <label className="block text-sm">Name<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
            <label className="block text-sm">Category<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required /></label>
            <label className="block text-sm">Description<textarea className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Save</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
