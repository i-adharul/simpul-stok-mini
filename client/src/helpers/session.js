// Shared by the login page and the role switch in the navbar.
export function saveSession(data) {
  localStorage.setItem("access_token", data.access_token);
  localStorage.setItem("email", data.email);
  localStorage.setItem("role", data.role);
}

export function isDemoAccount(email) {
  return email === "admin@mail.com" || email === "staff@mail.com";
}
