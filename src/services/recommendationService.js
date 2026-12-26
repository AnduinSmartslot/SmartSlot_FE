import client from "../api/client";

export async function generateRecommendations(projectId) {
  const response = await client.post(`/api/projects/${projectId}/recommendations/generate`);
  return response.data.data;
}

export async function getRecommendations(projectId) {
  const response = await client.get(`/api/projects/${projectId}/recommendations`);
  return response.data.data;
}

export async function getRecommendation(id) {
  const response = await client.get(`/api/recommendations/${id}`);
  return response.data.data;
}

export async function simulateRecommendation(id, members) {
  const response = await client.post(`/api/recommendations/${id}/simulate`, { members });
  return response.data.data;
}

export async function approveRecommendation(id, note) {
  const response = await client.post(`/api/recommendations/${id}/approve`, { note: note || null });
  return response.data.data;
}

export async function rejectRecommendation(id, note) {
  const response = await client.post(`/api/recommendations/${id}/reject`, { note });
  return response.data.data;
}

export async function adjustRecommendation(id, members, note) {
  const response = await client.post(`/api/recommendations/${id}/adjust`, {
    members,
    note: note || null,
  });
  return response.data.data;
}

export async function generateAiExplanation(projectId, recommendationId) {
  const response = await client.post(
    `/api/projects/${projectId}/generate-ai-explanation`,
    { recommendationId },
    { timeout: 60000 },
  );
  return response.data.data;
}

export async function getAssignments(projectId) {
  const response = await client.get(`/api/projects/${projectId}/assignments`);
  return response.data.data;
}

export async function simulateManualAssignment(projectId, members) {
  const response = await client.post(`/api/projects/${projectId}/assignments/simulate`, { members });
  return response.data.data;
}

export async function assignManual(projectId, members, note) {
  const response = await client.post(`/api/projects/${projectId}/assignments/manual`, {
    members,
    note: note || null,
  });
  return response.data.data;
}
