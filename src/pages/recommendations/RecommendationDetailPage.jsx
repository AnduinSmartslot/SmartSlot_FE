import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import Modal from "../../components/common/Modal";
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
  adjustRecommendation,
  approveRecommendation,
  generateAiExplanation,
  getRecommendation,
  rejectRecommendation,
  simulateRecommendation,
} from "../../services/recommendationService";
import { getRequirements } from "../../services/requirementService";
import { formatScore } from "../../utils/format";

export default function RecommendationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recommendation, setRecommendation] = useState(null);
  const [project, setProject] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [slots, setSlots] = useState([]);
  const [simulation, setSimulation] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState("");
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [approveNote, setApproveNote] = useState("");
  const [rejectNote, setRejectNote] = useState("");
  const [adjustNote, setAdjustNote] = useState("");

  const canDecide = recommendation?.status === "Suggested";

  async function load(recommendationId = id) {
    const detail = await getRecommendation(recommendationId);
    const [projectDetail, requirementList, employeePage] = await Promise.all([
      getProject(detail.projectId),
      getRequirements(detail.projectId),
      getEmployees({ page: 1, size: 100, status: "Active" }),
    ]);
    setRecommendation(detail);
    setProject(projectDetail);
    setEmployees(employeePage.items);
    setSlots(buildMemberSlots(requirementList, detail.members));
    setSimulation(null);
  }

  useEffect(() => {
    let active = true;

    getRecommendation(id)
      .then(async (detail) => {
        const [projectDetail, requirementList, employeePage] = await Promise.all([
          getProject(detail.projectId),
          getRequirements(detail.projectId),
          getEmployees({ page: 1, size: 100, status: "Active" }),
        ]);
        if (!active) return;
        setError("");
        setSuccess("");
        setSimulation(null);
        setExplanation(null);
        setAdjustNote("");
        setApproveNote("");
        setRejectNote("");
        setApproveOpen(false);
        setRejectOpen(false);
        setRecommendation(detail);
        setProject(projectDetail);
        setEmployees(employeePage.items);
        setSlots(buildMemberSlots(requirementList, detail.members));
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
  }

  function currentMembers() {
    if (slotsToMembers(slots).length === 0) {
      setError("Select at least one employee.");
      return null;
    }
    if (findDuplicateEmployee(slots)) {
      setError("Each employee can fill only one slot.");
      return null;
    }
    return slotsToMembers(slots);
  }

  async function handleSimulate() {
    const members = currentMembers();
    if (!members) return;
    setBusy("simulate");
    setError("");
    setSuccess("");
    try {
      const result = await simulateRecommendation(id, members);
      setSimulation(result);
      if (!result.isFeasible) {
        setError(result.infeasibleReason || "This team is not feasible.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function handleAdjust() {
    const members = currentMembers();
    if (!members) return;
    setBusy("adjust");
    setError("");
    setSuccess("");
    try {
      const adjusted = await adjustRecommendation(id, members, adjustNote);
      navigate(`/recommendations/${adjusted.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function handleApprove(event) {
    event.preventDefault();
    setBusy("approve");
    setError("");
    try {
      await approveRecommendation(id, approveNote);
      setApproveOpen(false);
      setSuccess("Team approved. Confirmed assignments were created.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function handleReject(event) {
    event.preventDefault();
    if (!rejectNote.trim()) {
      setError("Reject note is required.");
      return;
    }
    setBusy("reject");
    setError("");
    try {
      await rejectRecommendation(id, rejectNote.trim());
      setRejectOpen(false);
      setSuccess("Recommendation rejected.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function handleExplain() {
    setBusy("explain");
    setError("");
    try {
      const result = await generateAiExplanation(recommendation.projectId, recommendation.id);
      setExplanation(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  }

  if (error && !recommendation) return <Alert>{error}</Alert>;
  if (!recommendation || !project) return <p className="text-slate-500">Loading recommendation...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link className="text-sm text-emerald-800" to={`/projects/${project.id}/recommendations`}>
            Back to recommendations
          </Link>
          <h1 className="mt-2 text-3xl font-semibold">
            {recommendation.parentRecommendationId ? "Adjusted team" : `Rank ${recommendation.rank}`}
          </h1>
          <p className="text-sm text-slate-500">
            {project.name}
            {recommendation.parentRecommendationId ? ` · adjusted from #${recommendation.parentRecommendationId}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge value={recommendation.status} />
          {recommendation.isPartialTeam && <StatusBadge value="Partial" />}
          <Link className="rounded-xl border border-slate-200 px-4 py-2 text-sm" to={`/projects/${project.id}/assignments`}>
            Assignments
          </Link>
        </div>
      </div>
      <Alert>{error}</Alert>
      <Alert tone="success">{success}</Alert>
      {recommendation.isPartialTeam && (
        <Alert>This is a partial team. Approve is available only for a complete team.</Alert>
      )}

      <ScoreCards
        totalScore={recommendation.totalScore}
        averageIndividualScore={recommendation.averageIndividualScore}
        workloadBalanceScore={recommendation.workloadBalanceScore}
      />

      {recommendation.explanation && (
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Backend explanation</h2>
          <p className="mt-2 text-sm text-slate-600">{recommendation.explanation}</p>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Member scores</h2>
        <MemberScoreTable members={recommendation.members} />
      </section>

      <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">AI explanation</h2>
            <p className="text-sm text-slate-500">
              The model explains backend scores. It does not choose people or change the ranking.
            </p>
          </div>
          <button
            className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
            type="button"
            disabled={busy === "explain"}
            onClick={handleExplain}
          >
            {busy === "explain" ? "Explaining..." : "Generate explanation"}
          </button>
        </div>
        {explanation && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-500">
              Source: {explanation.source}
              {explanation.usedFallback ? " · fallback from backend facts" : ""}
            </p>
            {explanation.fallbackReason && <p className="text-amber-800">{explanation.fallbackReason}</p>}
            <div>
              <h3 className="font-semibold">Why this team</h3>
              <p className="mt-1 text-slate-600">{explanation.whyThisTeam || explanation.explanation}</p>
            </div>
            {explanation.rankingReason && (
              <div>
                <h3 className="font-semibold">Ranking reason</h3>
                <p className="mt-1 text-slate-600">{explanation.rankingReason}</p>
              </div>
            )}
            {explanation.memberInsights?.length > 0 && (
              <div>
                <h3 className="font-semibold">Member insights</h3>
                <div className="mt-2 space-y-2">
                  {explanation.memberInsights.map((insight) => (
                    <div key={`${insight.employeeId}-${insight.roleName}`} className="rounded-xl border border-slate-100 p-3">
                      <p className="font-medium">{insight.employeeName} · {insight.roleName}</p>
                      {insight.strengths?.length > 0 && <p className="mt-1 text-slate-600">Strengths: {insight.strengths.join("; ")}</p>}
                      {insight.weaknesses?.length > 0 && <p className="mt-1 text-slate-600">Watch: {insight.weaknesses.join("; ")}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {explanation.workloadRisks?.length > 0 && (
              <div>
                <h3 className="font-semibold">Workload risks</h3>
                <div className="mt-2 space-y-2">
                  {explanation.workloadRisks.map((risk) => (
                    <div key={`${risk.employeeId}-${risk.roleName}`} className="rounded-xl border border-slate-100 p-3">
                      <p className="font-medium">{risk.employeeName} · {risk.severity}</p>
                      <p className="mt-1 text-slate-600">
                        Peak utilization after assignment: {formatScore(risk.peakUtilizationAfterAssignment)}%
                      </p>
                      <p className="mt-1 text-slate-600">{risk.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {explanation.managerConsiderations?.length > 0 && (
              <div>
                <h3 className="font-semibold">Manager considerations</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-600">
                  {explanation.managerConsiderations.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {canDecide && (
        <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-xl font-semibold">Adjust team</h2>
            <p className="text-sm text-slate-500">
              Change members, simulate the new score, then save an adjusted recommendation. The original team stays unchanged.
            </p>
          </div>
          <TeamMemberEditor slots={slots} employees={employees} onChange={updateSlot} disabled={Boolean(busy)} />
          <label className="block text-sm">
            Adjustment note
            <textarea
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              value={adjustNote}
              onChange={(event) => setAdjustNote(event.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-xl border border-slate-200 px-4 py-2 disabled:opacity-60"
              type="button"
              disabled={Boolean(busy)}
              onClick={handleSimulate}
            >
              {busy === "simulate" ? "Simulating..." : "Simulate"}
            </button>
            <button
              className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
              type="button"
              disabled={Boolean(busy)}
              onClick={handleAdjust}
            >
              {busy === "adjust" ? "Saving..." : "Save adjustment"}
            </button>
          </div>
          {simulation && (
            <div className="space-y-3">
              <h3 className="font-semibold">Simulation result</h3>
              <p className="text-sm text-slate-600">
                Feasible: {simulation.isFeasible ? "Yes" : "No"}
                {simulation.isPartialTeam ? " · Partial team" : ""}
              </p>
              {simulation.infeasibleReason && <Alert>{simulation.infeasibleReason}</Alert>}
              <ScoreCards
                totalScore={simulation.totalScore}
                averageIndividualScore={simulation.averageIndividualScore}
                workloadBalanceScore={simulation.workloadBalanceScore}
              />
              {simulation.explanation && <p className="text-sm text-slate-600">{simulation.explanation}</p>}
              <MemberScoreTable members={simulation.members} />
            </div>
          )}
        </section>
      )}

      {canDecide && (
        <section className="flex flex-wrap gap-2">
          <button
            className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
            type="button"
            disabled={recommendation.isPartialTeam || Boolean(busy)}
            onClick={() => setApproveOpen(true)}
          >
            Approve team
          </button>
          <button
            className="rounded-xl border border-rose-200 px-4 py-2 text-rose-700"
            type="button"
            onClick={() => setRejectOpen(true)}
          >
            Reject
          </button>
        </section>
      )}

      {approveOpen && (
        <Modal title="Approve team" onClose={() => setApproveOpen(false)}>
          <form className="space-y-3" onSubmit={handleApprove}>
            <p className="text-sm text-slate-600">
              Approving creates confirmed assignments and sets the project to Active. Backend checks capacity again.
            </p>
            <label className="block text-sm">
              Note
              <textarea
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                value={approveNote}
                onChange={(event) => setApproveNote(event.target.value)}
              />
            </label>
            <button className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit" disabled={busy === "approve"}>
              {busy === "approve" ? "Approving..." : "Confirm approve"}
            </button>
          </form>
        </Modal>
      )}

      {rejectOpen && (
        <Modal title="Reject recommendation" onClose={() => setRejectOpen(false)}>
          <form className="space-y-3" onSubmit={handleReject}>
            <label className="block text-sm">
              Reason
              <textarea
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                value={rejectNote}
                onChange={(event) => setRejectNote(event.target.value)}
                required
              />
            </label>
            <button className="rounded-xl bg-rose-700 px-4 py-2 font-semibold text-white" type="submit" disabled={busy === "reject"}>
              {busy === "reject" ? "Rejecting..." : "Confirm reject"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
