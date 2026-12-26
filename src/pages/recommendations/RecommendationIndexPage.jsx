import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import { getProjects } from "../../services/projectService";

export default function RecommendationIndexPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [data, setData] = useState({ items: [], totalPages: 1 });
  const [error, setError] = useState("");

  async function load(nextPage = page) {
    try {
      const result = await getProjects({
        page: nextPage,
        size: 10,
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

    getProjects({
      page,
      size: 10,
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

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold">Team recommendations</h1>
        <p className="text-sm text-slate-500">
          Generate Top 3 teams from project requirements. The backend scores people; you decide the assignment.
        </p>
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
        <button className="rounded-xl border border-slate-200 px-4 py-2" type="button" onClick={() => { setPage(1); load(1); }}>Filter</button>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Project</th>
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
                  <div className="text-xs text-slate-500">{project.startDate} → {project.endDate}</div>
                </td>
                <td className="px-4 py-3"><StatusBadge value={project.status} /></td>
                <td className="px-4 py-3">{project.requirementCount}</td>
                <td className="px-4 py-3 text-right">
                  <Link className="text-emerald-800" to={`/projects/${project.id}/recommendations`}>Open recommendations</Link>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td className="px-4 py-8 text-slate-500" colSpan={4}>No projects found.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
    </div>
  );
}
