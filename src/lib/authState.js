// Remembers which page someone was on, so they return to it after logging in.
const AUTH_PATHS = ["/login", "/signup", "/forgot-password", "/reset-password"];

export function authState(location) {
  if (AUTH_PATHS.includes(location.pathname)) return location.state;
  return { from: location.pathname + location.search };
}

export function afterLogin(location) {
  const from = location.state?.from;
  return from && from !== "/" ? from : "/jobs";
}
