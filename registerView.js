import { apiRegister } from "../api.js";

export function renderRegisterView(container) {
  // Render registration form layout
  container.innerHTML = `
    <div class="auth-container">
      <h2>Create an Account</h2>
      <form id="register-form">
        <label for="username">Username</label>
        <input type="text" id="username" required placeholder="Choose a username">

        <label for="email">Email</label>
        <input type="email" id="email" required placeholder="Enter your email">

        <label for="password">Password</label>
        <input type="password" id="password" required placeholder="Enter a password">

        <label for="confirm">Confirm Password</label>
        <input type="password" id="confirm" required placeholder="Re-enter your password">

        <button class="btn-primary" type="submit">Register</button>
      </form>
      <p class="text-center mt-3">
        Already have an account?
        <button data-view="login" class="btn-link">Login</button>
      </p>
      <p id="register-message" class="message"></p>
    </div>
  `;

  const form = container.querySelector("#register-form");
  const msg = container.querySelector("#register-message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = form.username.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value.trim();
    const confirm = form.confirm.value.trim();

    // Validate required fields
    if (!username || !email || !password || !confirm) {
      msg.textContent = "Please fill in all fields.";
      msg.className = "message error";
      return;
    }

    // Validate password confirmation
    if (password !== confirm) {
      msg.textContent = "Passwords do not match.";
      msg.className = "message error";
      return;
    }

    const res = await apiRegister(username, password, email);

    // Handle successful or failed registration
    if (res.success) {
      msg.textContent = "Registration successful! Redirecting to login...";
      msg.className = "message success";
      setTimeout(() => {
        document.querySelector('[data-view="login"]').click();
      }, 1000);
    } else {
      msg.textContent = res.message || "Registration failed. Try again.";
      msg.className = "message error";
    }
  });
}
