import { apiGetUserPosts, apiCreateProfilePost, apiGetCurrentUser } from "../api.js";

export async function renderProfileView(container) {
  // Render base profile layout
  container.innerHTML = `
    <div class="profile-container">
      <div class="profile-header">
        <h1 id="profile-username">@username</h1>
      </div>
  
      <form id="post-form" class="post-form">
        <input type="text" id="caption" placeholder="Write a caption..." required>
        <input type="file" id="image" accept="image/*" required>
        <button class="btn-primary" type="submit">Post</button>
      </form>
  
      <div id="profile-message" class="message"></div>
      <div id="my-posts" class="posts-grid"></div>
    </div>
  `;
  
  const usernameEl = container.querySelector("#profile-username");
  const postsContainer = container.querySelector("#my-posts");
  const msg = container.querySelector("#profile-message");

  try {
    // Load current user info
    const resUser = await apiGetCurrentUser();
    if (resUser.success && resUser.user) {
      usernameEl.textContent = `@${resUser.user.username}`;
    } else {
      usernameEl.textContent = "Unknown user";
    }

    // Load user's posts
    const resPosts = await apiGetUserPosts();
    if (resPosts.success && resPosts.posts?.length > 0) {
      renderPosts(resPosts.posts, postsContainer);
    } else {
      postsContainer.innerHTML = `<p class="text-muted">No posts yet. Create your first!</p>`;
    }
  } catch (err) {
    console.error("Profile load error:", err);
    usernameEl.textContent = "Error loading profile";
  }

  // Handle new post submission
  const form = container.querySelector("#post-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";

    const caption = form.querySelector("#caption").value.trim();
    const image = form.querySelector("#image").files[0];

    // Validate post input
    if (!caption || !image) {
      msg.textContent = "Please add both caption and image.";
      msg.className = "message error";
      return;
    }

    // Create new post and refresh feed
    const res = await apiCreateProfilePost(createFormData(caption, image));
    if (res.success) {
      msg.textContent = "Post uploaded successfully!";
      msg.className = "message success";
      form.reset();
      renderPosts(res.posts, postsContainer);
    } else {
      msg.textContent = res.message || "Failed to upload post.";
      msg.className = "message error";
    }
  });
}

function createFormData(caption, image) {
  const fd = new FormData();
  fd.append("caption", caption);
  fd.append("image", image);
  return fd;
}

function renderPosts(posts, container) {
  // Sort posts by date and render each one
  container.innerHTML = posts
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(
      (p) => `
        <div class="post-card">
          <img src="${p.imageUrl}" alt="Post image" onerror="this.src='/images/default.jpg'">
          <p class="caption">${p.caption}</p>
          <small class="date">${new Date(p.createdAt).toLocaleString()}</small>
        </div>
      `
    )
    .join("");
}
