import client from "../api/client";

export async function getEmployees(params) {
  const response = await client.get("/api/employees", { params });
  return response.data.data;
}

export async function getEmployee(id) {
  const response = await client.get(`/api/employees/${id}`);
  return response.data.data;
}

export async function createEmployee(payload) {
  const response = await client.post("/api/employees", payload);
  return response.data.data;
}

export async function updateEmployee(id, payload) {
  const response = await client.put(`/api/employees/${id}`, payload);
  return response.data.data;
}

export async function deleteEmployee(id) {
  await client.delete(`/api/employees/${id}`);
}

export async function getWorkload(id, fromDate, toDate) {
  const response = await client.get(`/api/employees/${id}/workload`, {
    params: { fromDate, toDate },
  });
  return response.data.data;
}

export async function getAvailability(id) {
  const response = await client.get(`/api/employees/${id}/availability`);
  return response.data.data;
}

export async function createAvailability(id, payload) {
  const response = await client.post(`/api/employees/${id}/availability`, payload);
  return response.data.data;
}

export async function updateAvailability(availabilityId, payload) {
  const response = await client.put(`/api/availabilities/${availabilityId}`, payload);
  return response.data.data;
}

export async function deleteAvailability(availabilityId) {
  await client.delete(`/api/availabilities/${availabilityId}`);
}
