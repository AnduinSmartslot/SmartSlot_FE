import { Link } from "react-router-dom";
import { formatScore } from "../../utils/format";

export default function MemberScoreTable({ members }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
      <table className="w-full min-w-[920px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">Member</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Hours/week</th>
            <th className="px-4 py-3">Peak util.</th>
            <th className="px-4 py-3">Individual</th>
            <th className="px-4 py-3">Skill</th>
            <th className="px-4 py-3">Availability</th>
            <th className="px-4 py-3">Experience</th>
            <th className="px-4 py-3">Deadline</th>
          </tr>
        </thead>
        <tbody>
          {(members || []).map((member) => (
            <tr key={`${member.projectRequirementId}-${member.employeeId}`} className="border-t border-slate-100">
              <td className="px-4 py-3">
                <Link className="font-medium text-emerald-800" to={`/employees/${member.employeeId}`}>
                  {member.employeeName}
                </Link>
              </td>
              <td className="px-4 py-3">{member.roleName}</td>
              <td className="px-4 py-3">{member.allocatedHoursPerWeek}</td>
              <td className="px-4 py-3">{formatScore(member.peakUtilization)}%</td>
              <td className="px-4 py-3 font-medium">{formatScore(member.individualScore)}</td>
              <td className="px-4 py-3">{formatScore(member.skillScore)}</td>
              <td className="px-4 py-3">{formatScore(member.availabilityScore)}</td>
              <td className="px-4 py-3">{formatScore(member.experienceScore)}</td>
              <td className="px-4 py-3">{formatScore(member.deadlineScore)}</td>
            </tr>
          ))}
          {(!members || members.length === 0) && (
            <tr>
              <td className="px-4 py-8 text-slate-500" colSpan={9}>No members in this team.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
