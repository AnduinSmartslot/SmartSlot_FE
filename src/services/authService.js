import client from "../api/client";

export async function login(email, password) {
  const response = await client.post("/api/auth/login", { email, password });
  return response.data.data;
}

export async function getMe() {
  const response = await client.get("/api/auth/me");
  return response.data.data;
}

export async function logout(refreshToken) {
  await client.post("/api/auth/logout", { refreshToken });
}

export async function changePassword(currentPassword, newPassword) {
  await client.post("/api/auth/change-password", { currentPassword, newPassword });
}

export async function forgotPassword(email) {
  const response = await client.post("/api/auth/forgot-password", { email });
  return response.data.data;
}

export async function resetPassword(email, token, newPassword) {
  await client.post("/api/auth/reset-password", { email, token, newPassword });
}
