import { addDays, format, startOfWeek } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/common/Alert";
import { getEmployees, getWorkload } from "../../services/employeeService";

function defaultRange() {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  return {
    fromDate: format(start, "yyyy-MM-dd"),
    toDate: format(addDays(start, 27), "yyyy-MM-dd"),
  };
}

export default function WorkloadPage() {
  const [params, setParams] = useSearchParams();
  const initialRange = defaultRange();
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState(params.get("employeeId") || "");
  const [fromDate, setFromDate] = useState(initialRange.fromDate);
  const [toDate, setToDate] = useState(initialRange.toDate);
  const [workload, setWorkload] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    getEmployees({ page: 1, size: 100, status: "Active" })
      .then((result) => {
        if (!active) return;
        setEmployees(result.items);
        setEmployeeId((current) => current || (result.items[0] ? String(result.items[0].id) : ""));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, []);

  async function loadWorkload(nextEmployeeId = employeeId) {
    if (!nextEmployeeId) return;
    setLoading(true);
    try {
      const result = await getWorkload(nextEmployeeId, fromDate, toDate);
      setError("");
      setWorkload(result);
      setParams({ employeeId: String(nextEmployeeId) });
    } catch (err) {
      setWorkload(null);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!employeeId) return undefined;

    let active = true;
    getWorkload(employeeId, fromDate, toDate)
      .then((result) => {
        if (!active) return;
        setError("");
        setWorkload(result);
        setParams({ employeeId: String(employeeId) });
      })
      .catch((err) => {
        if (!active) return;
        setWorkload(null);
        setError(getErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, [employeeId]);

  const chartData = useMemo(() => (
    (workload?.weeks || []).map((week) => ({
      week: week.weekStart,
      committed: week.committedHours,
      available: week.availableHours,
    }))
  ), [workload]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold">Workload</h1>
        <p className="text-sm text-slate-500">Weekly capacity uses Monday to Sunday weeks.</p>
      </div>
      <Alert>{error}</Alert>
      <form
        className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          loadWorkload();
        }}
      >
        <label className="text-sm">Employee
          <select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={employeeId} onChange={(event) => setEmployeeId(event.target.value)}>
            <option value="">Select employee</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>{employee.fullName}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">From
          <input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
        </label>
        <label className="text-sm">To
          <input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
        </label>
        <div className="flex items-end">
          <button className="w-full rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">
            {loading ? "Loading..." : "Load weeks"}
          </button>
        </div>
      </form>

      {workload && (
        <>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="font-semibold">{workload.fullName}</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="committed" fill="#0f766e" name="Committed hours" />
                  <Bar dataKey="available" fill="#99f6e4" name="Available hours" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Week</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Unavailable</th>
                  <th className="px-4 py-3">Effective</th>
                  <th className="px-4 py-3">Committed</th>
                  <th className="px-4 py-3">Available</th>
                  <th className="px-4 py-3">Utilization</th>
                </tr>
              </thead>
              <tbody>
                {workload.weeks.map((week) => (
                  <tr key={week.weekStart} className="border-t border-slate-100">
                    <td className="px-4 py-3">{week.weekStart} → {week.weekEnd}</td>
                    <td className="px-4 py-3">{week.weeklyCapacityHours}</td>
                    <td className="px-4 py-3">{week.unavailableHours}</td>
                    <td className="px-4 py-3">{week.effectiveCapacityHours}</td>
                    <td className="px-4 py-3">{week.committedHours}</td>
                    <td className="px-4 py-3">{week.availableHours}</td>
                    <td className="px-4 py-3">{week.utilizationPercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
