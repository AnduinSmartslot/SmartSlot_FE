import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import AvailabilityPanel from "../../components/employees/AvailabilityPanel";
import { getAvailability, getEmployee, getEmployees } from "../../services/employeeService";

export default function AvailabilityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("employeeId") || "";
  const [employees, setEmployees] = useState([]);
  const [employee, setEmployee] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getEmployees({ page: 1, size: 100, status: "Active" })
      .then((result) => {
        if (!active) return;
        setEmployees(result.items);
        if (!selectedId && result.items[0]) {
          setSearchParams({ employeeId: String(result.items[0].id) }, { replace: true });
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, [selectedId, setSearchParams]);

  useEffect(() => {
    if (!selectedId) return undefined;
    let active = true;

    Promise.all([getEmployee(selectedId), getAvailability(selectedId)])
      .then(([detail, availability]) => {
        if (!active) return;
        setEmployee(detail);
        setPeriods(availability);
        setError("");
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, [selectedId]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold">Resource Availability</h1>
        <p className="text-sm text-slate-500">Record leave and other unavailable hours used by workload and matching.</p>
      </div>
      <Alert>{error}</Alert>
      <label className="block max-w-md text-sm">
        Employee
        <select
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
          value={selectedId}
          onChange={(event) => setSearchParams({ employeeId: event.target.value })}
        >
          {employees.map((item) => (
            <option key={item.id} value={item.id}>
              {item.fullName} · {item.jobTitle}
            </option>
          ))}
        </select>
      </label>
      {employee && (
        <>
          <p className="text-sm text-slate-500">
            Weekly capacity {employee.weeklyCapacityHours}h.{" "}
            <Link className="text-emerald-800" to={`/employees/${employee.id}`}>Open employee profile</Link>
            {" · "}
            <Link className="text-emerald-800" to={`/workload?employeeId=${employee.id}`}>View workload</Link>
          </p>
          <AvailabilityPanel employee={employee} periods={periods} onChanged={setPeriods} />
        </>
      )}
    </div>
  );
}
