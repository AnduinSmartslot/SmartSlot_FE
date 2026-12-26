export function buildMemberSlots(requirements, members) {
  const remaining = [...(members || [])];
  const slots = [];

  (requirements || []).forEach((requirement) => {
    for (let index = 0; index < requirement.requiredHeadcount; index += 1) {
      const matchIndex = remaining.findIndex((member) => member.projectRequirementId === requirement.id);
      const member = matchIndex >= 0 ? remaining.splice(matchIndex, 1)[0] : null;
      slots.push({
        key: `${requirement.id}-${index}`,
        projectRequirementId: requirement.id,
        roleName: requirement.roleName,
        employeeId: member ? String(member.employeeId) : "",
      });
    }
  });

  return slots;
}

export function slotsToMembers(slots) {
  return slots
    .filter((slot) => slot.employeeId)
    .map((slot) => ({
      employeeId: Number(slot.employeeId),
      projectRequirementId: Number(slot.projectRequirementId),
    }));
}

export function findDuplicateEmployee(slots) {
  const seen = new Set();
  for (const slot of slots) {
    if (!slot.employeeId) continue;
    if (seen.has(slot.employeeId)) return true;
    seen.add(slot.employeeId);
  }
  return false;
}
