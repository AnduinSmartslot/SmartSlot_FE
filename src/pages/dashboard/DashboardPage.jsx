import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import StatusBadge from "../../components/common/StatusBadge";
import { useAuth } from "../../context/useAuth";
import { getEmployees } from "../../services/employeeService";
import { getProjects } from "../../services/projectService";
import { getSkills } from "../../services/skillService";
import { getUsers } from "../../services/userService";

const projectStatuses = ["Draft", "Planning", "Active", "Completed", "Cancelled"];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ employees: 0, skills: 0, users: 0, projects: 0 });
  const [statusCounts, setStatusCounts] = useState({});
  const [recentProjects, setRecentProjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [employeePage, skillPage, projectPage, userPage] = await Promise.all([
          getEmployees({ page: 1, size: 1 }),
          getSkills({ page: 1, size: 1 }),
          getProjects({ page: 1, size: 100 }),
          user.role === "Admin" ? getUsers({ page: 1, size: 1 }) : Promise.resolve(null),
        ]);
        if (!active) return;

        const counts = Object.fromEntries(projectStatuses.map((status) => [status, 0]));
        projectPage.items.forEach((project) => {
          counts[project.status] = (counts[project.status] || 0) + 1;
        });

        setStats({
          employees: employeePage.total,
          skills: skillPage.total,
          users: userPage?.total ?? 0,
          projects: projectPage.total,
        });
        setStatusCounts(counts);
        setRecentProjects(projectPage.items.slice(0, 5));
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user.role]);

  const cards = [
    { label: "Projects", value: stats.projects, to: "/projects" },
    { label: "Employees", value: stats.employees, to: "/employees" },
    { label: "Skills", value: stats.skills, to: "/skills" },
    ...(user.role === "Admin" ? [{ label: "Users", value: stats.users, to: "/users" }] : []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-emerald-800">Signed in as {user.role}</p>
        <h1 className="text-3xl font-semibold">Hello, {user.fullName}</h1>
      </div>
      <Alert>{error}</Alert>
      <div className="grid gap-4 md:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} to={card.to} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold">{card.value}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Projects by status</h2>
          <div className="mt-4 space-y-3">
            {projectStatuses.map((status) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <StatusBadge value={status} />
                <span className="font-semibold">{statusCounts[status] || 0}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent projects</h2>
            <Link className="text-sm text-emerald-800" to="/projects">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentProjects.map((project) => (
              <Link key={project.id} to={`/projects/${project.id}`} className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-3">
                <div>
                  <p className="font-medium">{project.name}</p>
                  <p className="text-xs text-slate-500">{project.startDate} → {project.endDate}</p>
                </div>
                <StatusBadge value={project.status} />
              </Link>
            ))}
            {recentProjects.length === 0 && <p className="text-sm text-slate-500">No projects yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
