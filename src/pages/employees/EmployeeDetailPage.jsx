import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import StatusBadge from "../../components/common/StatusBadge";
import AvailabilityPanel from "../../components/employees/AvailabilityPanel";
import { getAvailability, getEmployee } from "../../services/employeeService";

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [detail, periods] = await Promise.all([getEmployee(id), getAvailability(id)]);
        if (!active) return;
        setEmployee(detail);
        setAvailability(periods);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <Alert>{error}</Alert>;
  if (!employee) return <p className="text-slate-500">Loading employee...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link className="text-sm text-emerald-800" to="/employees">Back to employees</Link>
          <h1 className="mt-2 text-3xl font-semibold">{employee.fullName}</h1>
          <p className="text-sm text-slate-500">{employee.jobTitle} · {employee.department}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge value={employee.status} />
          <Link className="rounded-xl border border-slate-200 px-4 py-2 text-sm" to={`/availability?employeeId=${employee.id}`}>
            Manage availability
          </Link>
          <Link className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white" to={`/workload?employeeId=${employee.id}`}>
            View workload
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Email</p>
          <p className="mt-1 font-medium">{employee.email}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Weekly capacity</p>
          <p className="mt-1 font-medium">{employee.weeklyCapacityHours} hours</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Skills</p>
          <p className="mt-1 font-medium">{employee.skills?.length || 0}</p>
        </div>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Skills</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr><th className="py-2">Skill</th><th>Category</th><th>Level</th><th>Experience</th></tr>
            </thead>
            <tbody>
              {(employee.skills || []).map((skill) => (
                <tr key={skill.skillId} className="border-t border-slate-100">
                  <td className="py-2 font-medium">{skill.skillName}</td>
                  <td>{skill.category}</td>
                  <td>{skill.proficiencyLevel}/5</td>
                  <td>{skill.yearsOfExperience} years</td>
                </tr>
              ))}
              {(employee.skills || []).length === 0 && <tr><td className="py-4 text-slate-500" colSpan={4}>No skills assigned.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <AvailabilityPanel employee={employee} periods={availability} onChanged={setAvailability} />
    </div>
  );
}
