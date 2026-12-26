import client from "../api/client";

export async function getProjects(params) {
  const response = await client.get("/api/projects", { params });
  return response.data.data;
}

export async function getProject(id) {
  const response = await client.get(`/api/projects/${id}`);
  return response.data.data;
}

export async function createProject(payload) {
  const response = await client.post("/api/projects", payload);
  return response.data.data;
}

export async function updateProject(id, payload) {
  const response = await client.put(`/api/projects/${id}`, payload);
  return response.data.data;
}

export async function deleteProject(id) {
  await client.delete(`/api/projects/${id}`);
}
