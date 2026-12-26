import client from "../api/client";

export async function getSkills(params) {
  const response = await client.get("/api/skills", { params });
  return response.data.data;
}

export async function createSkill(payload) {
  const response = await client.post("/api/skills", payload);
  return response.data.data;
}

export async function updateSkill(id, payload) {
  const response = await client.put(`/api/skills/${id}`, payload);
  return response.data.data;
}

export async function deleteSkill(id) {
  await client.delete(`/api/skills/${id}`);
}
