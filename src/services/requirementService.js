import client from "../api/client";

export async function getRequirements(projectId) {
  const response = await client.get(`/api/projects/${projectId}/requirements`);
  return response.data.data;
}

export async function createRequirement(projectId, payload) {
  const response = await client.post(`/api/projects/${projectId}/requirements`, payload);
  return response.data.data;
}

export async function updateRequirement(id, payload) {
  const response = await client.put(`/api/requirements/${id}`, payload);
  return response.data.data;
}

export async function deleteRequirement(id) {
  await client.delete(`/api/requirements/${id}`);
}
