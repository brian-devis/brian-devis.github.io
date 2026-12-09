(() => {
  const VALID_PROJECTS = ["rag-agent", "aijob", "pr-reviewer", "livestream"];

  // 1. Theme toggle with localStorage persistence
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("brian_portfolio_theme", theme);
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
  }

  (function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("brian_portfolio_theme");
    } catch (_) {
      saved = null;
    }
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      applyTheme("light");
    }
  })();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // 2. Project tabs + URL hash sync
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const panels = Array.from(document.querySelectorAll(".project-panel"));

  function activateProject(projectId, updateHash) {
    if (!VALID_PROJECTS.includes(projectId)) {
      return;
    }
    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.project === projectId;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
    panels.forEach((panel) => {
      const isMatch = panel.id === `panel-${projectId}`;
      panel.classList.toggle("active", isMatch);
      panel.hidden = !isMatch;
    });
    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", `#${projectId}`);
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateProject(btn.dataset.project, true);
    });
  });

  function syncFromHash() {
    const hash = (window.location.hash || "").replace(/^#/, "");
    if (VALID_PROJECTS.includes(hash)) {
      activateProject(hash, false);
      const section = document.getElementById("projects");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();

  // 3. One-click email copy + toast feedback
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email") || "briandeviswmn@gmail.com";
      try {
        await copyText(email);
        showToast(`已复制邮箱：${email}`);
      } catch (_) {
        showToast(`请手动复制：${email}`);
      }
    });
  });
})();
