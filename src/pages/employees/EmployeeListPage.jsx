import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import { createEmployee, deleteEmployee, getEmployees, updateEmployee } from "../../services/employeeService";
import { getSkills } from "../../services/skillService";

const emptyForm = {
  fullName: "",
  email: "",
  department: "",
  jobTitle: "",
  weeklyCapacityHours: 40,
  status: "Active",
  skills: [],
};

function toPayload(form) {
  return {
    ...form,
    weeklyCapacityHours: Number(form.weeklyCapacityHours),
    skills: form.skills
      .filter((skill) => skill.skillId)
      .map((skill) => ({
        skillId: Number(skill.skillId),
        proficiencyLevel: Number(skill.proficiencyLevel),
        yearsOfExperience: Number(skill.yearsOfExperience),
      })),
  };
}

export default function EmployeeListPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [department, setDepartment] = useState("");
  const [data, setData] = useState({ items: [], totalPages: 1 });
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load(nextPage = page) {
    try {
      const result = await getEmployees({
        page: nextPage,
        size: 10,
        status: status || undefined,
        department: department || undefined,
      });
      setError("");
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    let active = true;

    getEmployees({
      page,
      size: 10,
      status: status || undefined,
      department: department || undefined,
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

  useEffect(() => {
    let active = true;

    getSkills({ page: 1, size: 100 })
      .then((result) => {
        if (active) setCatalog(result.items);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(employee) {
    setEditing(employee);
    setForm({
      fullName: employee.fullName,
      email: employee.email,
      department: employee.department,
      jobTitle: employee.jobTitle,
      weeklyCapacityHours: employee.weeklyCapacityHours,
      status: employee.status,
      skills: (employee.skills || []).map((skill) => ({
        skillId: skill.skillId,
        proficiencyLevel: skill.proficiencyLevel,
        yearsOfExperience: skill.yearsOfExperience,
      })),
    });
    setOpen(true);
  }

  function updateSkill(index, patch) {
    setForm((current) => ({
      ...current,
      skills: current.skills.map((skill, skillIndex) => (
        skillIndex === index ? { ...skill, ...patch } : skill
      )),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const payload = toPayload(form);
      if (editing) await updateEmployee(editing.id, payload);
      else await createEmployee(payload);
      setOpen(false);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(employee) {
    if (!window.confirm(`Delete employee ${employee.fullName}?`)) return;
    try {
      await deleteEmployee(employee.id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Employees</h1>
          <p className="text-sm text-slate-500">HR records used for matching. These people do not sign in.</p>
        </div>
        <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="button" onClick={openCreate}>Add employee</button>
      </div>
      <Alert>{error}</Alert>
      <div className="flex flex-wrap gap-2">
        <input className="rounded-xl border border-slate-200 px-3 py-2" placeholder="Department" value={department} onChange={(event) => setDepartment(event.target.value)} />
        <select className="rounded-xl border border-slate-200 px-3 py-2" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <button className="rounded-xl border border-slate-200 px-4 py-2" type="button" onClick={() => { setPage(1); load(1); }}>Filter</button>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Job title</th>
              <th className="px-4 py-3">Capacity</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {data.items.map((employee) => (
              <tr key={employee.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <Link className="font-medium text-emerald-800" to={`/employees/${employee.id}`}>{employee.fullName}</Link>
                  <div className="text-xs text-slate-500">{employee.email}</div>
                </td>
                <td className="px-4 py-3">{employee.department}</td>
                <td className="px-4 py-3">{employee.jobTitle}</td>
                <td className="px-4 py-3">{employee.weeklyCapacityHours}h</td>
                <td className="px-4 py-3"><StatusBadge value={employee.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button className="mr-3 text-emerald-800" type="button" onClick={() => openEdit(employee)}>Edit</button>
                  <button className="text-rose-700" type="button" onClick={() => handleDelete(employee)}>Delete</button>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td className="px-4 py-8 text-slate-500" colSpan={6}>No employees found.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
      {open && (
        <Modal title={editing ? "Edit employee" : "Add employee"} onClose={() => setOpen(false)}>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block text-sm">Full name<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required /></label>
              <label className="block text-sm">Email<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
              <label className="block text-sm">Department<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} required /></label>
              <label className="block text-sm">Job title<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.jobTitle} onChange={(event) => setForm({ ...form, jobTitle: event.target.value })} required /></label>
              <label className="block text-sm">Weekly capacity<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="number" min="0.01" max="168" step="0.01" value={form.weeklyCapacityHours} onChange={(event) => setForm({ ...form, weeklyCapacityHours: event.target.value })} required /></label>
              <label className="block text-sm">Status
                <select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Skills</p>
                <button className="text-sm text-emerald-800" type="button" onClick={() => setForm({ ...form, skills: [...form.skills, { skillId: "", proficiencyLevel: 3, yearsOfExperience: 1 }] })}>
                  Add skill
                </button>
              </div>
              {form.skills.map((skill, index) => (
                <div key={`${skill.skillId}-${index}`} className="grid gap-2 md:grid-cols-[1fr_90px_90px_auto]">
                  <select className="rounded-xl border border-slate-200 px-3 py-2" value={skill.skillId} onChange={(event) => updateSkill(index, { skillId: event.target.value })} required>
                    <option value="">Select skill</option>
                    {catalog.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  <input className="rounded-xl border border-slate-200 px-3 py-2" type="number" min="1" max="5" value={skill.proficiencyLevel} onChange={(event) => updateSkill(index, { proficiencyLevel: event.target.value })} />
                  <input className="rounded-xl border border-slate-200 px-3 py-2" type="number" min="0" max="80" step="0.1" value={skill.yearsOfExperience} onChange={(event) => updateSkill(index, { yearsOfExperience: event.target.value })} />
                  <button className="text-sm text-rose-700" type="button" onClick={() => setForm({ ...form, skills: form.skills.filter((_, skillIndex) => skillIndex !== index) })}>Remove</button>
                </div>
              ))}
            </div>
            <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Save</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
