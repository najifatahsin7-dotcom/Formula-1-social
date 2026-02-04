import { apiGetFeed } from "../api.js";

export async function renderFeedView(container) {
  // Display temporary loading message
  container.innerHTML = `
    <div class="container mt-4">
      <h2>🏁 Feed</h2>
      <p class="text-muted">Fetching your personalized feed...</p>
    </div>
  `;

  try {
    const res = await apiGetFeed();

    // Handle empty or failed feed responses
    if (!res.success) {
      container.innerHTML = `
        <div class="container mt-4">
          <h2>🏁 Feed</h2>
          <p class="alert alert-warning">${res.message || "No feed available."}</p>
        </div>`;
      return;
    }

    const { posts, breakingNews } = res;

    // Build the feed layout dynamically using API data
    const html = `
      <div class="container mt-4">
        <h2>🏁 Your Feed</h2>

        <section class="mb-4">
          <h4><i class="fa-solid fa-bolt"></i> Breaking News</h4>
          ${breakingNews
            .map(
              (n) => `
              <div class="card p-3 mb-2 shadow-sm">
                <h5>${n.title}</h5>
                <p>${n.summary}</p>
              </div>`
            )
            .join("")}
        </section>

        <section>
          <h4><i class="fa-solid fa-camera"></i> Recent Posts</h4>
          ${
            posts.length
              ? posts
                  .map(
                    (p) => `
                <div class="card p-3 mb-3 shadow-sm">
                  <h5>@${p.username}</h5>
                  ${
                    p.imageUrl
                      ? `<img src="${p.imageUrl}" alt="Post image" class="img-fluid mb-2">`
                      : ""
                  }
                  <p>${p.caption}</p>
                  <small class="text-muted">${new Date(
                    p.createdAt
                  ).toLocaleString()}</small>
                </div>`
                  )
                  .join("")
              : `<p class="text-muted">No posts yet. Follow someone or post something!</p>`
          }
        </section>
      </div>
    `;

    // Update container with rendered feed
    container.innerHTML = html;
  } catch (err) {
    console.error("Feed render error:", err);

    // Display error message if data fetching fails
    container.innerHTML = `
      <div class="container mt-4">
        <h2>🏁 Feed</h2>
        <p class="alert alert-danger">Failed to load feed.</p>
      </div>`;
  }
}
