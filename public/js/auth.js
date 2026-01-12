// IMPORTANT: backend URL
const API_BASE_URL = "http://localhost:3000";

// Alert
function showAlert(message, type = "error") {
  const alertContainer = document.getElementById("alertContainer");
  alertContainer.innerHTML = `<div class="alert ${type}">${message}</div>`;
}

// Login
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role })
    });

    const data = await res.json();

    if (!res.ok) {
      showAlert(data.error || "Login failed");
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.user.role);

    if (data.user.role === "admin") location.href = "admin.html";
    if (data.user.role === "doctor") location.href = "doctor.html";
    if (data.user.role === "patient") location.href = "patient.html";

  } catch (err) {
    showAlert("Network error. Backend not reachable.");
  }
});
