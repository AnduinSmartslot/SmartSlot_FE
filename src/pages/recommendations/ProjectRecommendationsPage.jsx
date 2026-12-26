import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDateTime, formatScore } from "../../utils/format";
import { getProject } from "../../services/projectService";
import { generateRecommendations, getRecommendations } from "../../services/recommendationService";
import { getRequirements } from "../../services/requirementService";

function canGenerate(project, requirements) {
  return project
    && requirements.length > 0
    && project.status !== "Completed"
    && project.status !== "Cancelled";
}

export default function ProjectRecommendationsPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [runs, setRuns] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generating, setGenerating] = useState(false);

  async function load() {
    const [detail, requirementList, runList] = await Promise.all([
      getProject(id),
      getRequirements(id),
      getRecommendations(id),
    ]);
    setProject(detail);
    setRequirements(requirementList);
    setRuns(runList);
  }

  useEffect(() => {
    let active = true;

    Promise.all([
      getProject(id),
      getRequirements(id),
      getRecommendations(id),
    ])
      .then(([detail, requirementList, runList]) => {
        if (!active) return;
        setProject(detail);
        setRequirements(requirementList);
        setRuns(runList);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleGenerate() {
    setGenerating(true);
    setError("");
    setSuccess("");
    try {
      await generateRecommendations(id);
      await load();
      setSuccess("Top teams generated from backend scores.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  }

  if (error && !project) return <Alert>{error}</Alert>;
  if (!project) return <p className="text-slate-500">Loading recommendations...</p>;

  const latestRun = runs[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link className="text-sm text-emerald-800" to={`/projects/${project.id}`}>Back to project</Link>
          <h1 className="mt-2 text-3xl font-semibold">{project.name}</h1>
          <p className="text-sm text-slate-500">Team recommendations ranked by backend score.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge value={project.status} />
          <Link className="rounded-xl border border-slate-200 px-4 py-2 text-sm" to={`/projects/${project.id}/assignments`}>
            Assignments
          </Link>
          {canGenerate(project, requirements) && (
            <button
              className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
              type="button"
              disabled={generating}
              onClick={handleGenerate}
            >
              {generating ? "Generating..." : "Generate Top 3"}
            </button>
          )}
        </div>
      </div>
      <Alert>{error}</Alert>
      <Alert tone="success">{success}</Alert>
      {requirements.length === 0 && (
        <Alert>Add at least one requirement before generating recommendations.</Alert>
      )}
      {(project.status === "Completed" || project.status === "Cancelled") && (
        <Alert>Completed or cancelled projects cannot generate new recommendations.</Alert>
      )}

      {latestRun && (
        <section className="space-y-3">
          <div>
            <h2 className="text-xl font-semibold">Latest run</h2>
            <p className="text-sm text-slate-500">
              {formatDateTime(latestRun.createdAt)} · algorithm {latestRun.algorithmVersion}
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {latestRun.recommendations.filter((item) => !item.parentRecommendationId).map((recommendation) => (
              <article key={recommendation.id} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm text-slate-500">Rank {recommendation.rank}</p>
                    <p className="text-2xl font-semibold">{formatScore(recommendation.totalScore)}</p>
                  </div>
                  <StatusBadge value={recommendation.status} />
                </div>
                {recommendation.isPartialTeam && (
                  <p className="mt-2 text-sm text-amber-800">Partial team</p>
                )}
                <ul className="mt-3 space-y-1 text-sm">
                  {recommendation.members.map((member) => (
                    <li key={`${member.projectRequirementId}-${member.employeeId}`}>
                      {member.roleName}: {member.employeeName}
                    </li>
                  ))}
                </ul>
                <Link className="mt-4 inline-block text-sm font-medium text-emerald-800" to={`/recommendations/${recommendation.id}`}>
                  View detail
                </Link>
              </article>
            ))}
          </div>
          {latestRun.recommendations.some((item) => item.parentRecommendationId) && (
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <h3 className="font-semibold">Adjusted teams</h3>
              <div className="mt-3 space-y-2">
                {latestRun.recommendations.filter((item) => item.parentRecommendationId).map((recommendation) => (
                  <Link
                    key={recommendation.id}
                    to={`/recommendations/${recommendation.id}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-3 text-sm"
                  >
                    <span>
                      Adjusted from #{recommendation.parentRecommendationId} · score {formatScore(recommendation.totalScore)}
                    </span>
                    <StatusBadge value={recommendation.status} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {runs.length === 0 && (
        <div className="rounded-2xl bg-white p-5 text-sm text-slate-500 shadow-sm">
          No recommendation runs yet.
        </div>
      )}

      {runs.length > 1 && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Previous runs</h2>
          {runs.slice(1).map((run) => (
            <article key={run.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{formatDateTime(run.createdAt)} · {run.algorithmVersion}</p>
              <div className="mt-3 space-y-2">
                {run.recommendations.map((recommendation) => (
                  <Link
                    key={recommendation.id}
                    to={`/recommendations/${recommendation.id}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-3 text-sm"
                  >
                    <span>
                      {recommendation.parentRecommendationId ? "Adjusted team" : `Rank ${recommendation.rank}`}
                      {" · "}
                      {formatScore(recommendation.totalScore)}
                    </span>
                    <StatusBadge value={recommendation.status} />
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
