const SKIP_KEY = "smartslot.skipDemoAutoLogin";

export const DEMO_MANAGER_EMAIL = "manager@smartslot.local";
export const DEMO_MANAGER_PASSWORD = "test123";

export function isDemoAutoLoginEnabled() {
  return import.meta.env.VITE_DEMO_AUTO_LOGIN !== "false";
}

export function shouldSkipDemoAutoLogin() {
  return sessionStorage.getItem(SKIP_KEY) === "1";
}

export function skipDemoAutoLogin() {
  sessionStorage.setItem(SKIP_KEY, "1");
}

export function allowDemoAutoLogin() {
  sessionStorage.removeItem(SKIP_KEY);
}

export function shouldStartDemoSession() {
  return isDemoAutoLoginEnabled() && !shouldSkipDemoAutoLogin();
}
