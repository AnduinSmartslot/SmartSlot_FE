import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import { createProject, deleteProject, getProjects, updateProject } from "../../services/projectService";

const emptyForm = {
  name: "",
  description: "",
  startDate: "",
  endDate: "",
  priority: "Medium",
  status: "Draft",
  estimatedEffort: "",
};

function toPayload(form) {
  return {
    name: form.name,
    description: form.description || null,
    startDate: form.startDate,
    endDate: form.endDate,
    priority: form.priority,
    status: form.status,
    estimatedEffort: form.estimatedEffort === "" ? null : Number(form.estimatedEffort),
  };
}

export default function ProjectListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [data, setData] = useState({ items: [], totalPages: 1 });
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load(nextPage = page) {
    try {
      const result = await getProjects({
        page: nextPage,
        size: 10,
        status: status || undefined,
        priority: priority || undefined,
      });
      setError("");
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    let active = true;

    getProjects({
      page,
      size: 10,
      status: status || undefined,
      priority: priority || undefined,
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

  function openEdit(project) {
    setEditing(project);
    setForm({
      name: project.name,
      description: project.description || "",
      startDate: project.startDate,
      endDate: project.endDate,
      priority: project.priority,
      status: project.status,
      estimatedEffort: project.estimatedEffort ?? "",
    });
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const payload = toPayload(form);
      if (editing) {
        await updateProject(editing.id, payload);
        setOpen(false);
        await load();
      } else {
        const created = await createProject(payload);
        setOpen(false);
        navigate(`/projects/${created.id}`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(project) {
    const message = project.status === "Active" || project.requirementCount > 0
      ? `Cancel or delete project ${project.name}? Projects with recommendations or assignments are cancelled instead of deleted.`
      : `Delete project ${project.name}?`;
    if (!window.confirm(message)) return;
    try {
      await deleteProject(project.id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Projects</h1>
          <p className="text-sm text-slate-500">Create a project, then add role requirements on the detail page.</p>
        </div>
        <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="button" onClick={openCreate}>Add project</button>
      </div>
      <Alert>{error}</Alert>
      <div className="flex flex-wrap gap-2">
        <select className="rounded-xl border border-slate-200 px-3 py-2" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option>Draft</option>
          <option>Planning</option>
          <option>Active</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </select>
        <select className="rounded-xl border border-slate-200 px-3 py-2" value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">All priorities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <button className="rounded-xl border border-slate-200 px-4 py-2" type="button" onClick={() => { setPage(1); load(1); }}>Filter</button>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Timeline</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Requirements</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {data.items.map((project) => (
              <tr key={project.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <Link className="font-medium text-emerald-800" to={`/projects/${project.id}`}>{project.name}</Link>
                  <div className="text-xs text-slate-500">{project.description || "No description"}</div>
                </td>
                <td className="px-4 py-3">{project.startDate} → {project.endDate}</td>
                <td className="px-4 py-3"><StatusBadge value={project.priority} /></td>
                <td className="px-4 py-3"><StatusBadge value={project.status} /></td>
                <td className="px-4 py-3">{project.requirementCount}</td>
                <td className="px-4 py-3 text-right">
                  <Link className="mr-3 text-emerald-800" to={`/projects/${project.id}/recommendations`}>Teams</Link>
                  <button className="mr-3 text-emerald-800" type="button" onClick={() => openEdit(project)}>Edit</button>
                  <button className="text-rose-700" type="button" onClick={() => handleDelete(project)}>Delete</button>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td className="px-4 py-8 text-slate-500" colSpan={6}>No projects found.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
      {open && (
        <Modal title={editing ? "Edit project" : "Add project"} onClose={() => setOpen(false)}>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <label className="block text-sm">Name<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
            <label className="block text-sm">Description<textarea className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block text-sm">Start date<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} required /></label>
              <label className="block text-sm">End date<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} required /></label>
              <label className="block text-sm">Priority
                <select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>
              <label className="block text-sm">Status
                <select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  <option>Draft</option>
                  <option>Planning</option>
                  <option>Active</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </label>
              <label className="block text-sm">Estimated effort (hours)<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="number" min="0.01" step="0.01" value={form.estimatedEffort} onChange={(event) => setForm({ ...form, estimatedEffort: event.target.value })} /></label>
            </div>
            <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Save</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
