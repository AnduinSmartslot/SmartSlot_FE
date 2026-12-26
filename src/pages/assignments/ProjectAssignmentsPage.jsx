import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import StatusBadge from "../../components/common/StatusBadge";
import MemberScoreTable from "../../components/recommendations/MemberScoreTable";
import ScoreCards from "../../components/recommendations/ScoreCards";
import TeamMemberEditor from "../../components/recommendations/TeamMemberEditor";
import {
  buildMemberSlots,
  findDuplicateEmployee,
  slotsToMembers,
} from "../../components/recommendations/teamSlots";
import { getEmployees } from "../../services/employeeService";
import { getProject } from "../../services/projectService";
import {
  assignManual,
  getAssignments,
  simulateManualAssignment,
} from "../../services/recommendationService";
import { getRequirements } from "../../services/requirementService";

export default function ProjectAssignmentsPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [slots, setSlots] = useState([]);
  const [simulation, setSimulation] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState("");

  const hasConfirmed = assignments.some((assignment) => assignment.status === "Confirmed");
  const canManualAssign = project
    && project.status !== "Completed"
    && project.status !== "Cancelled"
    && !hasConfirmed
    && slots.length > 0;

  async function load() {
    const [detail, assignmentList, requirementList, employeePage] = await Promise.all([
      getProject(id),
      getAssignments(id),
      getRequirements(id),
      getEmployees({ page: 1, size: 100, status: "Active" }),
    ]);
    setProject(detail);
    setAssignments(assignmentList);
    setEmployees(employeePage.items);
    setSlots(buildMemberSlots(requirementList, []));
    setSimulation(null);
  }

  useEffect(() => {
    let active = true;

    Promise.all([
      getProject(id),
      getAssignments(id),
      getRequirements(id),
      getEmployees({ page: 1, size: 100, status: "Active" }),
    ])
      .then(([detail, assignmentList, requirementList, employeePage]) => {
        if (!active) return;
        setProject(detail);
        setAssignments(assignmentList);
        setEmployees(employeePage.items);
        setSlots(buildMemberSlots(requirementList, []));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, [id]);

  function updateSlot(index, employeeId) {
    setSlots((current) => current.map((slot, slotIndex) => (
      slotIndex === index ? { ...slot, employeeId } : slot
    )));
    setSimulation(null);
    setSuccess("");
  }

  function validateSlots() {
    if (slots.some((slot) => !slot.employeeId)) {
      setError("Select an employee for every required slot.");
      return false;
    }
    if (findDuplicateEmployee(slots)) {
      setError("The same employee cannot fill more than one slot.");
      return false;
    }
    return true;
  }

  async function handleSimulate() {
    if (!validateSlots()) return;
    setBusy("simulate");
    setError("");
    try {
      const result = await simulateManualAssignment(id, slotsToMembers(slots));
      setSimulation(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function handleConfirm() {
    if (!validateSlots()) return;
    if (!window.confirm("Confirm this manual team? The project will become Active.")) return;
    setBusy("confirm");
    setError("");
    try {
      await assignManual(id, slotsToMembers(slots));
      await load();
      setSuccess("Manual assignment confirmed.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  if (error && !project) return <Alert>{error}</Alert>;
  if (!project) return <p className="text-slate-500">Loading assignments...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link className="text-sm text-emerald-800" to={`/projects/${project.id}`}>Back to project</Link>
          <h1 className="mt-2 text-3xl font-semibold">{project.name}</h1>
          <p className="text-sm text-slate-500">Review confirmed assignments or assign a team manually after hard-constraint checks.</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={project.status} />
          <Link className="rounded-xl border border-slate-200 px-4 py-2 text-sm" to={`/projects/${project.id}/recommendations`}>
            Recommendations
          </Link>
        </div>
      </div>
      <Alert>{error}</Alert>
      <Alert tone="success">{success}</Alert>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Hours/week</th>
              <th className="px-4 py-3">Timeline</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Recommendation</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => (
              <tr key={assignment.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <Link className="font-medium text-emerald-800" to={`/employees/${assignment.employeeId}`}>
                    {assignment.employeeName}
                  </Link>
                </td>
                <td className="px-4 py-3">{assignment.roleName}</td>
                <td className="px-4 py-3">{assignment.allocatedHoursPerWeek}</td>
                <td className="px-4 py-3">{assignment.startDate} → {assignment.endDate}</td>
                <td className="px-4 py-3"><StatusBadge value={assignment.status} /></td>
                <td className="px-4 py-3">
                  {assignment.teamRecommendationId ? (
                    <Link className="text-emerald-800" to={`/recommendations/${assignment.teamRecommendationId}`}>
                      #{assignment.teamRecommendationId}
                    </Link>
                  ) : "Manual"}
                </td>
              </tr>
            ))}
            {assignments.length === 0 && (
              <tr>
                <td className="px-4 py-8 text-slate-500" colSpan={6}>
                  No assignments yet. Approve a suggested team or assign people manually.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {canManualAssign && (
        <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold">Manual assignment</h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose people yourself. The backend still checks skills, experience, availability, and workload before confirming.
            </p>
          </div>
          <TeamMemberEditor slots={slots} employees={employees} onChange={updateSlot} disabled={Boolean(busy)} />
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm"
              type="button"
              disabled={Boolean(busy)}
              onClick={handleSimulate}
            >
              {busy === "simulate" ? "Checking..." : "Simulate"}
            </button>
            <button
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
              type="button"
              disabled={Boolean(busy)}
              onClick={handleConfirm}
            >
              {busy === "confirm" ? "Confirming..." : "Confirm manual assignment"}
            </button>
          </div>
          {simulation && (
            <div className="space-y-4">
              <Alert tone={simulation.isFeasible ? "success" : "error"}>
                {simulation.isFeasible
                  ? "This team passes hard constraints."
                  : simulation.infeasibleReason || "This team is not feasible."}
              </Alert>
              <ScoreCards
                totalScore={simulation.totalScore}
                averageIndividualScore={simulation.averageIndividualScore}
                workloadBalanceScore={simulation.workloadBalanceScore}
              />
              <MemberScoreTable members={simulation.members} />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
