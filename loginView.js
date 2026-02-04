import { apiLogin } from "../api.js";

export function renderLoginView(container) {
  // Render login form layout
  container.innerHTML = `
    <div class="auth-container">
      <h2>Login</h2>
      <form id="login-form">
        <label for="username">Username</label>
        <input type="text" id="username" required placeholder="Enter your username">

        <label for="password">Password</label>
        <input type="password" id="password" required placeholder="Enter your password">

        <button class="btn-primary" type="submit">Login</button>
      </form>
      <p class="text-center mt-3">
        Don’t have an account?
        <button data-view="register" class="btn-link">Register</button>
      </p>
      <p id="login-message" class="message"></p>
    </div>
  `;

  const form = container.querySelector("#login-form");
  const msg = container.querySelector("#login-message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = form.username.value.trim();
    const password = form.password.value.trim();

    // Validate empty fields before sending request
    if (!username || !password) {
      msg.textContent = "Please fill in both fields.";
      msg.className = "message error";
      return;
    }

    const res = await apiLogin(username, password);

    // Handle successful login
    if (res.success) {
      msg.textContent = `Welcome back, ${res.user.username}! Redirecting...`;
      msg.className = "message success";

      // Update navbar state immediately after login
      if (window.updateNavbar) {
        window.updateNavbar(true);
      }

      // Redirect to homepage after short delay
      setTimeout(() => {
        document.querySelector('[data-view="home"]').click();
      }, 800);
    }
  });
}
