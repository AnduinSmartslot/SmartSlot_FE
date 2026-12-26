import client from "../api/client";

export async function getUsers(params) {
  const response = await client.get("/api/users", { params });
  return response.data.data;
}

export async function createUser(payload) {
  const response = await client.post("/api/users", payload);
  return response.data.data;
}

export async function updateUser(id, payload) {
  const response = await client.put(`/api/users/${id}`, payload);
  return response.data.data;
}

export async function resetUserPassword(id, newPassword) {
  await client.post(`/api/users/${id}/reset-password`, { newPassword });
}
