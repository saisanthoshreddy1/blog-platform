// ============================================
// Blogify — Frontend JavaScript Logic
// Handles API calls, state management, and DOM binding
// ============================================

const API_BASE = window.location.origin + "/api";

// ============================================
// 1. Storage & State Helper Functions
// ============================================

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  const userStr = localStorage.getItem("user");
  try {
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
}

function isLoggedIn() {
  return !!getToken();
}

function saveAuth(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

/**
 * Make an HTTP request to the API with JWT header when authenticated.
 */
async function api(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  // If the server returns 401 or 403, clear local storage and redirect to login
  if (response.status === 401 || response.status === 403) {
    if (isLoggedIn()) {
      clearAuth();
      if (!window.location.pathname.includes("login")) {
        window.location.href = "/login";
      }
    }
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "An unexpected error occurred.");
  }

  return data;
}

function showError(id, message) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = message;
    el.style.display = message ? "block" : "none";
  }
}

function clearErrors() {
  document.querySelectorAll(".form-error").forEach((el) => {
    el.textContent = "";
    el.style.display = "none";
  });
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ============================================
// 2. Global Navbar Setup
// ============================================

function setupNavbar() {
  const user = getUser();
  const navDashboard = document.getElementById("nav-dashboard");
  const navUserGreeting = document.getElementById("nav-user-greeting");
  const navLogin = document.getElementById("nav-login");
  const navRegister = document.getElementById("nav-register");
  const navLogout = document.getElementById("nav-logout");
  const navLinks = document.getElementById("nav-links");

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById("mobile-menu-btn");
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  if (isLoggedIn() && user) {
    if (navDashboard) navDashboard.style.display = "inline-block";
    if (navUserGreeting) {
      navUserGreeting.textContent = `Hi, ${user.username}`;
      navUserGreeting.style.display = "inline-block";
    }
    if (navLogin) navLogin.style.display = "none";
    if (navRegister) navRegister.style.display = "none";
    if (navLogout) {
      navLogout.style.display = "inline-block";
      navLogout.addEventListener("click", () => {
        clearAuth();
        window.location.href = "/";
      });
    }
  } else {
    if (navDashboard) navDashboard.style.display = "none";
    if (navUserGreeting) navUserGreeting.style.display = "none";
    if (navLogin) navLogin.style.display = "inline-block";
    if (navRegister) navRegister.style.display = "inline-block";
    if (navLogout) navLogout.style.display = "none";
  }
}

// ============================================
// 3. Login Page Setup
// ============================================

const loginForm = document.getElementById("login-form");
if (loginForm) {
  // If already logged in, send to dashboard
  if (isLoggedIn()) {
    window.location.href = "/dashboard";
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const btn = document.getElementById("login-btn");

    btn.disabled = true;
    btn.querySelector(".btn-text").textContent = "Signing In...";

    try {
      const data = await api("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      saveAuth(data.token, data.user);
      window.location.href = "/dashboard";
    } catch (err) {
      showError("login-error", err.message);
      btn.disabled = false;
      btn.querySelector(".btn-text").textContent = "Sign In";
    }
  });
}

// ============================================
// 4. Register Page Setup
// ============================================

const registerForm = document.getElementById("register-form");
if (registerForm) {
  if (isLoggedIn()) {
    window.location.href = "/dashboard";
  }

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const username = document.getElementById("register-username").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;
    const btn = document.getElementById("register-btn");

    btn.disabled = true;
    btn.querySelector(".btn-text").textContent = "Creating Account...";

    try {
      const data = await api("/register", {
        method: "POST",
        body: JSON.stringify({ username, email, password }),
      });

      saveAuth(data.token, data.user);
      window.location.href = "/dashboard";
    } catch (err) {
      showError("register-error", err.message);
      btn.disabled = false;
      btn.querySelector(".btn-text").textContent = "Create Account";
    }
  });
}

// ============================================
// 5. Index Page (Home Feed) Setup
// ============================================

const blogGrid = document.getElementById("blog-grid");
if (blogGrid) {
  setupNavbar();
  loadFeed();

  // Search trigger
  const searchBtn = document.getElementById("search-btn");
  const searchInput = document.getElementById("search-input");

  if (searchBtn && searchInput) {
    searchBtn.addEventListener("click", () => loadFeed(searchInput.value.trim()));
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        loadFeed(searchInput.value.trim());
      }
    });
  }
}

async function loadFeed(searchTerm = "") {
  const loading = document.getElementById("posts-loading");
  const empty = document.getElementById("posts-empty");

  blogGrid.innerHTML = "";
  loading.style.display = "block";
  empty.style.display = "none";

  try {
    const data = await api("/posts");
    loading.style.display = "none";

    let posts = data.posts;

    // Filter local side for simple frontend search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          p.content.toLowerCase().includes(term) ||
          p.author.toLowerCase().includes(term)
      );
    }

    if (posts.length === 0) {
      empty.style.display = "block";
    } else {
      posts.forEach((post) => {
        const card = createPostCard(post);
        blogGrid.appendChild(card);
      });
    }
  } catch (err) {
    loading.style.display = "none";
    blogGrid.innerHTML = `<p class="form-error" style="display:block;">Failed to load feed: ${err.message}</p>`;
  }
}

function createPostCard(post) {
  const card = document.createElement("div");
  card.className = "post-card";

  // Prevent XSS
  const safeTitle = escapeHtml(post.title);
  const safeAuthor = escapeHtml(post.author);
  const safeExcerpt = escapeHtml(post.content.substring(0, 150)) + (post.content.length > 150 ? "..." : "");

  card.innerHTML = `
    ${
      post.image_url
        ? `<img class="post-card-img" src="${escapeAttr(post.image_url)}" alt="${safeTitle}" onerror="this.replaceWith(createImagePlaceholder())">`
        : `<div class="post-card-img-placeholder">✍️</div>`
    }
    <div class="post-card-body">
      <div class="post-card-meta">
        <span>By ${safeAuthor}</span>
        <span>•</span>
        <span>${formatDate(post.created_at)}</span>
      </div>
      <h2 class="post-card-title">${safeTitle}</h2>
      <p class="post-card-excerpt">${safeExcerpt}</p>
      <div class="post-card-footer">
        <span class="post-author">By ${safeAuthor}</span>
        <a href="/post?id=${post.id}" class="btn btn-sm btn-primary">Read More</a>
      </div>
    </div>
  `;
  return card;
}

function createImagePlaceholder() {
  const ph = document.createElement("div");
  ph.className = "post-card-img-placeholder";
  ph.textContent = "✍️";
  return ph;
}

// ============================================
// 6. Post Detail Page Setup
// ============================================

const postDetailContainer = document.getElementById("post-detail-container");
if (postDetailContainer) {
  setupNavbar();

  // Extract ID from url search query
  const urlParams = new URLSearchParams(window.location.search);
  const postId = parseInt(urlParams.get("id"), 10);

  if (isNaN(postId)) {
    postDetailContainer.innerHTML = '<p class="form-error" style="display:block;">Error: Invalid blog post ID.</p>';
  } else {
    loadPostDetail(postId);
  }
}

async function loadPostDetail(postId) {
  const loading = document.getElementById("post-loading");
  const commentsSection = document.getElementById("comments-section");

  try {
    const data = await api(`/posts/${postId}`);
    loading.style.display = "none";
    commentsSection.style.display = "block";

    const post = data.post;

    // Render post detail
    const safeTitle = escapeHtml(post.title);
    const safeAuthor = escapeHtml(post.author);
    const safeContent = escapeHtml(post.content);

    postDetailContainer.innerHTML = `
      <div class="post-header">
        <div class="post-detail-meta">
          <span>Published by <strong>${safeAuthor}</strong></span>
          <span>•</span>
          <span>${formatDate(post.created_at)}</span>
        </div>
        <h1 class="post-detail-title">${safeTitle}</h1>
      </div>
      ${
        post.image_url
          ? `<img class="post-detail-img" src="${escapeAttr(post.image_url)}" alt="${safeTitle}" onerror="this.style.display='none'">`
          : ""
      }
      <div class="post-detail-content">${safeContent}</div>
    `;

    // Comments Setup
    setupCommentsSection(postId);
  } catch (err) {
    loading.style.display = "none";
    postDetailContainer.innerHTML = `<p class="form-error" style="display:block;">Error: ${err.message}</p>`;
  }
}

async function setupCommentsSection(postId) {
  const commentForm = document.getElementById("comment-form");
  const commentLoginPrompt = document.getElementById("comment-login-prompt");
  const addCommentBox = document.getElementById("add-comment-box");

  // Show/Hide comment submission box based on login state
  if (isLoggedIn()) {
    addCommentBox.style.display = "block";
    commentLoginPrompt.style.display = "none";

    // Bind comment submit
    commentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearErrors();

      const textarea = document.getElementById("comment-textarea");
      const submitBtn = document.getElementById("comment-submit-btn");
      const commentText = textarea.value.trim();

      submitBtn.disabled = true;
      submitBtn.textContent = "Posting...";

      try {
        await api(`/posts/${postId}/comments`, {
          method: "POST",
          body: JSON.stringify({ comment: commentText }),
        });

        textarea.value = "";
        loadComments(postId);
      } catch (err) {
        showError("comment-error", err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Post Comment";
      }
    });
  } else {
    addCommentBox.style.display = "none";
    commentLoginPrompt.style.display = "block";
  }

  // Load comment feed
  loadComments(postId);
}

async function loadComments(postId) {
  const commentsList = document.getElementById("comments-list");
  const countSpan = document.getElementById("comments-count");
  commentsList.innerHTML = '<div class="spinner"></div>';

  try {
    const data = await api(`/posts/${postId}/comments`);
    commentsList.innerHTML = "";
    countSpan.textContent = data.count;

    if (data.comments.length === 0) {
      commentsList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 1rem;">No comments yet. Be the first to share your thoughts!</p>';
      return;
    }

    const currentUser = getUser();

    data.comments.forEach((c) => {
      const commentItem = document.createElement("div");
      commentItem.className = "comment-item";

      const safeCommenter = escapeHtml(c.commenter);
      const safeComment = escapeHtml(c.comment);

      // Check if current user is the owner of the comment
      const isOwner = currentUser && currentUser.id === c.user_id;

      commentItem.innerHTML = `
        <div class="comment-content-wrapper">
          <div class="comment-meta">
            <span class="commenter-name">${safeCommenter}</span>
            <span>${formatDate(c.created_at)}</span>
          </div>
          <p class="comment-text">${safeComment}</p>
        </div>
        ${
          isOwner
            ? `<button class="btn btn-xs btn-danger delete-comment-btn" data-id="${c.id}">Delete</button>`
            : ""
        }
      `;

      // Bind delete action
      const delBtn = commentItem.querySelector(".delete-comment-btn");
      if (delBtn) {
        delBtn.addEventListener("click", () => deleteComment(c.id, postId));
      }

      commentsList.appendChild(commentItem);
    });
  } catch (err) {
    commentsList.innerHTML = `<p class="form-error" style="display:block;">Failed to load comments: ${err.message}</p>`;
  }
}

async function deleteComment(commentId, postId) {
  if (!confirm("Are you sure you want to delete this comment?")) return;

  try {
    await api(`/comments/${commentId}`, { method: "DELETE" });
    loadComments(postId);
  } catch (err) {
    alert("Failed to delete comment: " + err.message);
  }
}

// ============================================
// 7. Author Dashboard Page Setup
// ============================================

const dashboardPostsList = document.getElementById("dashboard-posts-list");
if (dashboardPostsList) {
  // If not logged in, redirect to login page
  if (!isLoggedIn()) {
    window.location.href = "/login";
  }

  setupNavbar();
  loadDashboardPosts();

  // Create/Edit post submit handler
  const postForm = document.getElementById("post-form");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  postForm.addEventListener("submit", handlePostFormSubmit);
  cancelEditBtn.addEventListener("click", resetPostForm);
}

async function loadDashboardPosts() {
  const loading = document.getElementById("manage-loading");
  const empty = document.getElementById("manage-empty");

  dashboardPostsList.innerHTML = "";
  loading.style.display = "block";
  empty.style.display = "none";

  try {
    const data = await api("/posts");
    loading.style.display = "none";

    const currentUser = getUser();
    // Filter to only display posts belonging to the logged-in user
    const myPosts = data.posts.filter((p) => p.user_id === currentUser.id);

    if (myPosts.length === 0) {
      empty.style.display = "block";
    } else {
      myPosts.forEach((post) => {
        const item = document.createElement("div");
        item.className = "dashboard-post-item";

        const safeTitle = escapeHtml(post.title);

        item.innerHTML = `
          <div class="dash-post-info">
            <h3 class="dash-post-title" title="${safeTitle}">${safeTitle}</h3>
            <span class="dash-post-date">Published on ${formatDate(post.created_at)}</span>
          </div>
          <div class="dash-post-actions">
            <a href="/post?id=${post.id}" class="btn btn-sm btn-secondary" target="_blank">View 👁️</a>
            <button class="btn btn-sm btn-primary edit-btn">Edit ✏️</button>
            <button class="btn btn-sm btn-danger delete-btn">Delete 🗑️</button>
          </div>
        `;

        // Bind Edit button click
        item.querySelector(".edit-btn").addEventListener("click", () => enterEditMode(post));

        // Bind Delete button click
        item.querySelector(".delete-btn").addEventListener("click", () => deletePost(post.id));

        dashboardPostsList.appendChild(item);
      });
    }
  } catch (err) {
    loading.style.display = "none";
    dashboardPostsList.innerHTML = `<p class="form-error" style="display:block;">Failed to load your stories: ${err.message}</p>`;
  }
}

async function handlePostFormSubmit(e) {
  e.preventDefault();
  clearErrors();

  const editIdInput = document.getElementById("edit-post-id");
  const titleInput = document.getElementById("post-title");
  const imageInput = document.getElementById("post-image");
  const contentInput = document.getElementById("post-content");
  const submitBtn = document.getElementById("post-submit-btn");

  const title = titleInput.value.trim();
  const image_url = imageInput.value.trim();
  const content = contentInput.value.trim();
  const editId = editIdInput.value;

  submitBtn.disabled = true;
  submitBtn.textContent = editId ? "Saving changes..." : "Publishing story...";

  const isEditing = !!editId;
  const endpoint = isEditing ? `/posts/${editId}` : "/posts";
  const method = isEditing ? "PUT" : "POST";

  try {
    await api(endpoint, {
      method,
      body: JSON.stringify({
        title,
        content,
        image_url: image_url || undefined,
      }),
    });

    resetPostForm();
    loadDashboardPosts();
  } catch (err) {
    showError("post-form-error", err.message);
    submitBtn.disabled = false;
    submitBtn.textContent = isEditing ? "Save Changes" : "Publish Story";
  }
}

function enterEditMode(post) {
  clearErrors();
  document.getElementById("form-title").textContent = "✏️ Edit Your Story";
  document.getElementById("edit-post-id").value = post.id;
  document.getElementById("post-title").value = post.title;
  document.getElementById("post-image").value = post.image_url || "";
  document.getElementById("post-content").value = post.content;

  document.getElementById("post-submit-btn").textContent = "Save Changes";
  document.getElementById("cancel-edit-btn").style.display = "inline-flex";

  // Scroll back up to the form for better UX on mobile
  document.querySelector(".publish-section").scrollIntoView({ behavior: "smooth" });
}

function resetPostForm() {
  clearErrors();
  document.getElementById("form-title").textContent = "📝 Write a New Story";
  document.getElementById("edit-post-id").value = "";
  document.getElementById("post-form").reset();

  const submitBtn = document.getElementById("post-submit-btn");
  submitBtn.disabled = false;
  submitBtn.textContent = "Publish Story";
  document.getElementById("cancel-edit-btn").style.display = "none";
}

async function deletePost(postId) {
  if (!confirm("Are you sure you want to delete this story? This will permanently delete all comments under it.")) {
    return;
  }

  try {
    await api(`/posts/${postId}`, { method: "DELETE" });
    loadDashboardPosts();
  } catch (err) {
    alert("Failed to delete post: " + err.message);
  }
}

// ============================================
// 8. Helper string escaping functions
// ============================================

function escapeHtml(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function escapeAttr(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
