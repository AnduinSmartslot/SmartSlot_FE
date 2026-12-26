import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import Modal from "../../components/common/Modal";
import StatusBadge from "../../components/common/StatusBadge";
import { getProject } from "../../services/projectService";
import { createRequirement, deleteRequirement, getRequirements, updateRequirement } from "../../services/requirementService";
import { getSkills } from "../../services/skillService";

const emptyRequirement = {
  roleName: "",
  requiredHeadcount: 1,
  requiredHoursPerWeek: 20,
  minExperienceYears: 1,
  isMandatory: true,
  skills: [{ skillId: "", requiredLevel: 3, weight: 100, isMandatory: true }],
};

function toRequirementPayload(form) {
  return {
    roleName: form.roleName,
    requiredHeadcount: Number(form.requiredHeadcount),
    requiredHoursPerWeek: Number(form.requiredHoursPerWeek),
    minExperienceYears: Number(form.minExperienceYears),
    isMandatory: Boolean(form.isMandatory),
    skills: form.skills
      .filter((skill) => skill.skillId)
      .map((skill) => ({
        skillId: Number(skill.skillId),
        requiredLevel: Number(skill.requiredLevel),
        weight: Number(skill.weight),
        isMandatory: Boolean(skill.isMandatory),
      })),
  };
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyRequirement);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  const canEditRequirements = project && project.status !== "Completed" && project.status !== "Cancelled";
  const weightTotal = useMemo(
    () => form.skills.reduce((sum, skill) => sum + Number(skill.weight || 0), 0),
    [form.skills],
  );

  async function load() {
    const [detail, requirementList, skillPage] = await Promise.all([
      getProject(id),
      getRequirements(id),
      getSkills({ page: 1, size: 100 }),
    ]);
    setProject(detail);
    setRequirements(requirementList);
    setCatalog(skillPage.items);
  }

  useEffect(() => {
    let active = true;

    Promise.all([
      getProject(id),
      getRequirements(id),
      getSkills({ page: 1, size: 100 }),
    ])
      .then(([detail, requirementList, skillPage]) => {
        if (!active) return;
        setProject(detail);
        setRequirements(requirementList);
        setCatalog(skillPage.items);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, [id]);

  function openCreate() {
    setEditing(null);
    setForm(emptyRequirement);
    setOpen(true);
  }

  function openEdit(requirement) {
    setEditing(requirement);
    setForm({
      roleName: requirement.roleName,
      requiredHeadcount: requirement.requiredHeadcount,
      requiredHoursPerWeek: requirement.requiredHoursPerWeek,
      minExperienceYears: requirement.minExperienceYears,
      isMandatory: requirement.isMandatory,
      skills: requirement.skills.map((skill) => ({
        skillId: skill.skillId,
        requiredLevel: skill.requiredLevel,
        weight: skill.weight,
        isMandatory: skill.isMandatory,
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
    if (Math.abs(weightTotal - 100) > 0.01) {
      setError("Skill weights must add up to 100.");
      return;
    }

    try {
      const payload = toRequirementPayload(form);
      if (editing) await updateRequirement(editing.id, payload);
      else await createRequirement(id, payload);
      setOpen(false);
      setError("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(requirement) {
    if (!window.confirm(`Delete requirement ${requirement.roleName}?`)) return;
    try {
      await deleteRequirement(requirement.id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (error && !project) return <Alert>{error}</Alert>;
  if (!project) return <p className="text-slate-500">Loading project...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link className="text-sm text-emerald-800" to="/projects">Back to projects</Link>
          <h1 className="mt-2 text-3xl font-semibold">{project.name}</h1>
          <p className="text-sm text-slate-500">{project.description || "No description"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge value={project.priority} />
          <StatusBadge value={project.status} />
          <Link className="rounded-xl border border-slate-200 px-4 py-2 text-sm" to={`/projects/${project.id}/recommendations`}>
            Recommendations
          </Link>
          <Link className="rounded-xl border border-slate-200 px-4 py-2 text-sm" to={`/projects/${project.id}/assignments`}>
            Assignments
          </Link>
        </div>
      </div>
      <Alert>{error}</Alert>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Timeline</p>
          <p className="mt-1 font-medium">{project.startDate} → {project.endDate}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Estimated effort</p>
          <p className="mt-1 font-medium">{project.estimatedEffort ? `${project.estimatedEffort} hours` : "—"}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Requirements</p>
          <p className="mt-1 font-medium">{requirements.length}</p>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Requirements</h2>
            <p className="text-sm text-slate-500">Each role needs skills whose weights add up to 100.</p>
          </div>
          {canEditRequirements && (
            <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="button" onClick={openCreate}>
              Add requirement
            </button>
          )}
        </div>
        {requirements.map((requirement) => (
          <article key={requirement.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">{requirement.roleName}</h3>
                <p className="text-sm text-slate-500">
                  {requirement.requiredHeadcount} people · {requirement.requiredHoursPerWeek}h/week · min {requirement.minExperienceYears} years
                  {requirement.isMandatory ? " · Mandatory" : " · Optional"}
                </p>
              </div>
              {canEditRequirements && (
                <div>
                  <button className="mr-3 text-emerald-800" type="button" onClick={() => openEdit(requirement)}>Edit</button>
                  <button className="text-rose-700" type="button" onClick={() => handleDelete(requirement)}>Delete</button>
                </div>
              )}
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr><th className="py-2">Skill</th><th>Level</th><th>Weight</th><th>Mandatory</th></tr>
                </thead>
                <tbody>
                  {requirement.skills.map((skill) => (
                    <tr key={skill.skillId} className="border-t border-slate-100">
                      <td className="py-2 font-medium">{skill.skillName}</td>
                      <td>{skill.requiredLevel}/5</td>
                      <td>{skill.weight}%</td>
                      <td>{skill.isMandatory ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
        {requirements.length === 0 && (
          <div className="rounded-2xl bg-white p-5 text-sm text-slate-500 shadow-sm">No requirements yet.</div>
        )}
      </section>

      {open && (
        <Modal title={editing ? "Edit requirement" : "Add requirement"} onClose={() => setOpen(false)}>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block text-sm">Role name<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.roleName} onChange={(event) => setForm({ ...form, roleName: event.target.value })} required /></label>
              <label className="block text-sm">Headcount<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="number" min="1" max="50" value={form.requiredHeadcount} onChange={(event) => setForm({ ...form, requiredHeadcount: event.target.value })} required /></label>
              <label className="block text-sm">Hours per week<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="number" min="0.01" max="168" step="0.01" value={form.requiredHoursPerWeek} onChange={(event) => setForm({ ...form, requiredHoursPerWeek: event.target.value })} required /></label>
              <label className="block text-sm">Min experience (years)<input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="number" min="0" max="80" step="0.1" value={form.minExperienceYears} onChange={(event) => setForm({ ...form, minExperienceYears: event.target.value })} required /></label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isMandatory} onChange={(event) => setForm({ ...form, isMandatory: event.target.checked })} />
              Mandatory role
            </label>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Skills · total weight {weightTotal}%</p>
                <button className="text-sm text-emerald-800" type="button" onClick={() => setForm({ ...form, skills: [...form.skills, { skillId: "", requiredLevel: 3, weight: 0, isMandatory: true }] })}>
                  Add skill
                </button>
              </div>
              {form.skills.map((skill, index) => (
                <div key={`${skill.skillId}-${index}`} className="grid gap-2 md:grid-cols-[1fr_80px_80px_auto_auto]">
                  <select className="rounded-xl border border-slate-200 px-3 py-2" value={skill.skillId} onChange={(event) => updateSkill(index, { skillId: event.target.value })} required>
                    <option value="">Select skill</option>
                    {catalog.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  <input className="rounded-xl border border-slate-200 px-3 py-2" type="number" min="1" max="5" value={skill.requiredLevel} onChange={(event) => updateSkill(index, { requiredLevel: event.target.value })} />
                  <input className="rounded-xl border border-slate-200 px-3 py-2" type="number" min="0.01" max="100" step="0.01" value={skill.weight} onChange={(event) => updateSkill(index, { weight: event.target.value })} />
                  <label className="flex items-center gap-1 text-xs">
                    <input type="checkbox" checked={skill.isMandatory} onChange={(event) => updateSkill(index, { isMandatory: event.target.checked })} />
                    Mandatory
                  </label>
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
