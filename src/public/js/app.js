const TOKEN_KEY = "mood_notes_token";

const moodLabels = {
  happy: "Happy",
  sad: "Sad",
  angry: "Angry",
  anxious: "Anxious",
  excited: "Excited",
  neutral: "Neutral",
};

const getToken = () => localStorage.getItem(TOKEN_KEY);
const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const apiRequest = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

const setMessage = (elementId, text, type = "error") => {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.textContent = text;
  el.classList.remove("hidden", "error", "success");
  el.classList.add(type);
};

const clearMessage = (elementId) => {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.textContent = "";
  el.classList.add("hidden");
  el.classList.remove("error", "success");
};

const handleSignup = () => {
  const form = document.getElementById("signup-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage("form-message");

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value,
    };

    try {
      const data = await apiRequest("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setToken(data.token);
      setMessage("form-message", data.message || "Signup successful", "success");
      window.setTimeout(() => {
        window.location.href = "/dashboard";
      }, 500);
    } catch (error) {
      setMessage("form-message", error.message || "Signup failed");
    }
  });
};

const handleLogin = () => {
  const form = document.getElementById("login-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage("form-message");

    const payload = {
      email: form.email.value.trim(),
      password: form.password.value,
    };

    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setToken(data.token);
      setMessage("form-message", data.message || "Login successful", "success");
      window.setTimeout(() => {
        window.location.href = "/dashboard";
      }, 500);
    } catch (error) {
      setMessage("form-message", error.message || "Login failed");
    }
  });
};

const createStatItems = (stats) => {
  const moodOrder = ["happy", "excited", "neutral", "anxious", "sad", "angry"];
  return moodOrder
    .map((mood) => ({ mood, count: stats?.[mood] || 0 }))
    .map(
      ({ mood, count }) => `
        <div class="stat-item">
          <span class="stat-label">${moodLabels[mood]}</span>
          <strong class="stat-value">${count}</strong>
        </div>
      `
    )
    .join("");
};

const renderNotes = (notes) => {
  const list = document.getElementById("notes-list");
  if (!list) return;

  if (!notes.length) {
    list.innerHTML = "<p class=\"helper-text\">No notes yet for this filter.</p>";
    return;
  }

  list.innerHTML = notes
    .map(
      (note) => `
      <article class="note-card">
        <div class="note-top">
          <h3>${note.title}</h3>
          <span class="mood-badge">${note.moodEmoji || ""} ${moodLabels[note.mood] || note.mood}</span>
        </div>
        <p>${note.content}</p>
        <div class="note-meta">
          <small>${new Date(note.createdAt).toLocaleString()}</small>
          <button type="button" class="danger-button" data-note-id="${note.id}">Delete</button>
        </div>
      </article>
      `
    )
    .join("");
};

const loadDashboardData = async () => {
  const [profile, notesData, statsData] = await Promise.all([
    apiRequest("/api/auth/me"),
    apiRequest("/api/notes"),
    apiRequest("/api/notes/stats"),
  ]);

  const greeting = document.getElementById("user-greeting");
  const statsGrid = document.getElementById("stats-grid");

  if (greeting) {
    greeting.textContent = `Signed in as ${profile.user.name} (${profile.user.email})`;
  }

  if (statsGrid) {
    statsGrid.innerHTML = createStatItems(statsData.moodBreakdown);
  }

  renderNotes(notesData.notes || []);
};

const handleNoteCreation = () => {
  const form = document.getElementById("note-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage("note-message");

    const payload = {
      title: form.title.value.trim(),
      content: form.content.value.trim(),
    };

    try {
      const data = await apiRequest("/api/notes", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setMessage("note-message", data.message || "Note created", "success");
      form.reset();
      await loadDashboardData();
    } catch (error) {
      setMessage("note-message", error.message || "Could not create note");
    }
  });
};

const handleNoteDelete = () => {
  const list = document.getElementById("notes-list");
  if (!list) return;

  list.addEventListener("click", async (event) => {
    const btn = event.target.closest("button[data-note-id]");
    if (!btn) return;

    const noteId = btn.getAttribute("data-note-id");
    if (!noteId) return;

    try {
      await apiRequest(`/api/notes/${noteId}`, { method: "DELETE" });
      await loadDashboardData();
    } catch (error) {
      setMessage("note-message", error.message || "Could not delete note");
    }
  });
};

const handleMoodFilter = () => {
  const filter = document.getElementById("mood-filter");
  if (!filter) return;

  filter.addEventListener("change", async () => {
    try {
      const moodQuery = filter.value ? `?mood=${encodeURIComponent(filter.value)}` : "";
      const notesData = await apiRequest(`/api/notes${moodQuery}`);
      renderNotes(notesData.notes || []);
    } catch (error) {
      setMessage("note-message", error.message || "Could not filter notes");
    }
  });
};

const setupAuthUI = () => {
  const logoutButton = document.getElementById("logout-button");
  if (!logoutButton) return;

  if (getToken()) {
    logoutButton.classList.remove("hidden");
  }

  logoutButton.addEventListener("click", () => {
    clearToken();
    window.location.href = "/login";
  });
};

const handleDashboard = async () => {
  if (!getToken()) {
    window.location.href = "/login";
    return;
  }

  handleNoteCreation();
  handleNoteDelete();
  handleMoodFilter();

  try {
    await loadDashboardData();
  } catch (error) {
    clearToken();
    window.location.href = "/login";
  }
};

const initHome = () => {
  if (getToken()) {
    const buttons = document.querySelectorAll('a[href="/login"], a[href="/signup"]');
    buttons.forEach((btn) => {
      btn.setAttribute("href", "/dashboard");
      if (btn.textContent.toLowerCase().includes("login") || btn.textContent.toLowerCase().includes("account")) {
        btn.textContent = "Open Dashboard";
      }
    });
  }
};

const init = () => {
  const page = document.body.dataset.page;
  setupAuthUI();

  if (page === "signup") handleSignup();
  if (page === "login") handleLogin();
  if (page === "dashboard") handleDashboard();
  if (page === "home") initHome();
};

document.addEventListener("DOMContentLoaded", init);
