import { apiSearch, apiSearchContent, apiFollow } from "../api.js";

export function renderSearchView(container) {
  // Render the base layout
  container.innerHTML = `
    <div class="container mt-4">
      <h2><i class="fa-solid fa-magnifying-glass"></i> Search</h2>
      <form id="search-form" class="mb-4">
        <div class="input-group">
          <input 
            type="text" 
            id="search-query" 
            class="form-control" 
            placeholder="Search users or posts..." 
            required
          >
          <button class="btn btn-primary" type="submit">Search</button>
        </div>
      </form>
      <div id="search-results">
        <p class="text-muted">Start typing to find users or content.</p>
      </div>
    </div>
  `;

  const form = container.querySelector("#search-form");
  const input = container.querySelector("#search-query");
  const results = container.querySelector("#search-results");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;

    results.innerHTML = `
      <p class="text-center mt-3">
        <i class="fa-solid fa-spinner fa-spin"></i> Searching...
      </p>
    `;

    try {
      // Fetch users and posts simultaneously
      const [userRes, contentRes] = await Promise.all([
        apiSearch(q),
        apiSearchContent(q),
      ]);

      let html = "";

      // User results
      if (userRes.success && userRes.users?.length) {
        html += `
          <h4 class="mt-3 mb-2">👤 Users</h4>
          ${userRes.users
            .map(
              (u) => `
              <div class="card user-card p-3 mb-2 shadow-sm d-flex flex-row justify-content-between align-items-center">
                <div><h5 class="mb-0">@${u.username}</h5></div>
                <button 
                  class="btn ${
                    u.isFollowing ? "btn-success" : "btn-outline-primary"
                  } follow-btn" 
                  data-username="${u.username}" 
                  ${u.isFollowing ? "disabled" : ""}
                >
                  ${u.isFollowing ? "Following ✅" : "Follow"}
                </button>
              </div>
            `
            )
            .join("")}
        `;
      }

      // Contents results
      if (contentRes.success && contentRes.contents?.length) {
        html += `
          <h4 class="mt-4 mb-2">📝 Posts</h4>
          ${contentRes.contents
            .map((p) => {
              const caption = p.caption || p.text || "(no caption)";
              const createdAt = p.createdAt
                ? new Date(p.createdAt).toLocaleString()
                : "";

              const image = p.imageUrl
                ? `
                  <div class="post-media">
                    <img src="${p.imageUrl}" alt="Post image" loading="lazy">
                  </div>
                `
                : `
                  <div class="post-media placeholder"></div>
                `;

              return `
                <div class="card post-card p-3 mb-3 shadow-sm">
                  ${image}
                  <div class="caption">${caption}</div>
                  <small class="text-muted">${createdAt}</small>
                </div>
              `;
            })
            .join("")}
        `;
      }

      // If no result
      if (!html) {
        html = `
          <p class="alert alert-info mt-3">
            No users or posts found for "<strong>${q}</strong>".
          </p>
        `;
      }

      results.innerHTML = html;

      // Follow
      results.querySelectorAll(".follow-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const username = btn.dataset.username;
          btn.disabled = true;

          try {
            const res = await apiFollow(username);
            if (res.success) {
              btn.textContent = "Following ✅";
              btn.classList.replace("btn-outline-primary", "btn-success");
            } else {
              alert(res.message || "Failed to follow");
              btn.disabled = false;
            }
          } catch (err) {
            console.error(err);
            alert("Network error while trying to follow.");
            btn.disabled = false;
          }
        });
      });
    } catch (err) {
      console.error(err);
      results.innerHTML = `
        <p class="alert alert-danger mt-3">
          Search failed. Please try again later.
        </p>
      `;
    }
  });
}
