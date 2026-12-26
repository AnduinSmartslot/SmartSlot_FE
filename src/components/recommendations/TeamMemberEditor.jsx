export default function TeamMemberEditor({ slots, employees, onChange, disabled }) {
  return (
    <div className="space-y-3">
      {slots.map((slot, index) => (
        <label key={slot.key} className="grid gap-2 text-sm md:grid-cols-[220px_1fr] md:items-center">
          <span className="font-medium">{slot.roleName}</span>
          <select
            className="rounded-xl border border-slate-200 px-3 py-2"
            value={slot.employeeId}
            disabled={disabled}
            onChange={(event) => onChange(index, event.target.value)}
          >
            <option value="">Select employee</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.fullName} · {employee.jobTitle}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
