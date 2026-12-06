
// Loads Cognitive's feature scripts after authentication and data initialization.
(async function () {
  const page = window.location.pathname.split("/").pop() || "index.html";

  // Each page's scripts, in their required execution order.
  const pageScripts = {
    "index.html": [
      "store.js",
      "progress.js",
      "script.js",
      "calendar.js"
    ],
    "shop.html": [
      "store.js",
      "shop.js",
      "script.js"
    ],
    "course.html": [
      "courses.js",
      "lessons.js",
      "progress.js",
      "course.js",
      "script.js"
    ],
    "lesson.html": [
      "store.js",
      "courses.js",
      "lessons.js",
      "progress.js",
      "lesson.js",
      "script.js"
    ],
    "math.html": [
      "courses.js",
      "script.js"
    ],
    "language.html": [
      "script.js"
    ],
    "science.html": [
      "courses.js",
      "script.js"
    ],
    "reading.html": [
      "script.js"
    ],
    "history.html": [
      "script.js"
    ],
    "sources.html": [
      "script.js"
    ],
    "papers.html": [
      "script.js"
    ],
    "settings.html": [
      "settings.js",
      "script.js"
    ],
    "admin.html": [
      "store.js",
      "admin.js",
      "script.js"
    ]
  };

  try {
    // Wait for Supabase authentication and student data.
    await window.Auth.ready;

    // Stop if authentication failed or no account is available.
if (!window.Auth.current()) return;

// Display the authenticated student's account information.
window.Auth.renderAccountBox();

const scripts = pageScripts[page];

    if (!scripts) {
      throw new Error("No script configuration found for " + page);
    }

    // Load scripts one at a time, preserving their dependencies.
    for (const source of scripts) {
      await new Promise(function (resolve, reject) {
        const script = document.createElement("script");
        script.src = source + "?v=" + Date.now();
        script.onload = resolve;
        script.onerror = function () {
          reject(new Error("Could not load " + source));
        };
        document.body.appendChild(script);
      });
    }

  } catch (error) {
    console.error("Cognitive startup error:", error);

    document.body.insertAdjacentHTML(
      "beforeend",
      '<p style="padding:20px;color:#c0392b;">Cognitive could not finish loading. Please refresh the page.</p>'
    );
  }
})();
