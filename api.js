const API_BASE = "http://127.0.0.1:8080/M01043531";

// Helper for making API requests
async function fetchApi(path, options = {}) {
  const url = `${API_BASE}${path}`;

  const defaultOptions = {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  };

  const isFormData = options.body instanceof FormData;

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: isFormData ? {} : { ...defaultOptions.headers, ...options.headers },
  };

  try {
    const res = await fetch(url, finalOptions);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
    return data;
  } catch (err) {
    console.error(`API Error [${url}]:`, err.message);
    return { success: false, message: err.message };
  }
}

// Auth endpoints
export async function apiRegister(username, password) {
  return fetchApi("/register", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function apiLogin(username, password) {
  return fetchApi("/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function apiLogout() {
  return fetchApi("/login/logout", { method: "POST" });
}

export async function apiLoginStatus() {
  return fetchApi("/login/status");
}

// Profile-related endpoints
export async function apiGetCurrentUser() {
  return fetchApi("/users/me");
}

export async function apiGetUserPosts() {
  return fetchApi("/profile/posts");
}

export async function apiCreateProfilePost(formData) {
  return fetchApi("/profile/posts", {
    method: "POST",
    body: formData,
  });
}

export async function apiGetUserProfile(username) {
  return fetchApi(`/users/${encodeURIComponent(username)}`);
}

// Search and follow endpoints
export async function apiSearch(query) {
  const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`, {
    credentials: "include",
  });
  return res.json();
}

export async function apiFollow(username) {
  const res = await fetch(`${API_BASE}/users/${username}/follow`, {
    method: "POST",
    credentials: "include",
  });
  return res.json();
}

// Feed and content endpoints
export async function apiGetFeed() {
  return fetchApi("/feed");
}

export async function apiSearchContent(query) {
  const url = `/contents${query ? `?q=${encodeURIComponent(query)}` : ""}`;
  return fetchApi(url);
}

// Latest F1 race info 
export async function apiLatestF1Race() {
  try {
    const res = await fetch(`${API_BASE}/f1/latest-race`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Latest F1 race error:", err);
    return { success: false, message: err.message };
  }
}

// Sky Sports news 
export async function apiSkySportsF1() {
  try {
    const res = await fetch(`${API_BASE}/f1/news`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Sky F1 news error:", err);
    return { success: false, message: err.message };
  }
}
