
(function () {
  const supabase = window.supabaseClient;

  const PREFS_KEY = "cognitivePrefs";
  const CONFIG_KEY = "cognitiveConfig";

  const DATA_NAMES = [
    "cognitiveShop",
    "cognitiveActivity",
    "cognitiveProgress",
    "cognitiveCalendar"
  ];

  const PREF_DEFAULTS = {
    theme: "system",
    textSize: "medium",
    accent: "blue",
    motion: "system"
  };

  const DEFAULT_CONFIG = {
    pointsPerProblem: 10
  };

  let account = null;
  let cloudData = {};
  let saveQueue = Promise.resolve();

  // ---------- Local storage helpers ----------

  function read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null || value === undefined ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn("Could not save local data:", error);
    }
  }

  function key(name, id) {
    return "acct:" + (id || currentId()) + ":" + name;
  }

  // ---------- Appearance preferences ----------

  function getPrefs() {
    return Object.assign(
      {},
      PREF_DEFAULTS,
      read(PREFS_KEY, {})
    );
  }

  function applyPrefs() {
    const prefs = getPrefs();
    const root = document.documentElement;

    const systemDark = Boolean(
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );

    const dark =
      prefs.theme === "dark" ||
      (prefs.theme === "system" && systemDark);

    root.setAttribute("data-theme", dark ? "dark" : "light");
    root.setAttribute("data-text", prefs.textSize);
    root.setAttribute("data-accent", prefs.accent);
    root.setAttribute("data-motion", prefs.motion);
  }

  function setPrefs(changes) {
    write(
      PREFS_KEY,
      Object.assign(getPrefs(), changes)
    );

    applyPrefs();
  }

  applyPrefs();

  if (window.matchMedia) {
    const query = window.matchMedia("(prefers-color-scheme: dark)");

    const follow = function () {
      if (getPrefs().theme === "system") {
        applyPrefs();
      }
    };

    if (query.addEventListener) {
      query.addEventListener("change", follow);
    }
  }

  // ---------- Global configuration ----------

  function getConfig() {
    return Object.assign(
      {},
      DEFAULT_CONFIG,
      read(CONFIG_KEY, {})
    );
  }

  function setConfig(changes) {
    write(
      CONFIG_KEY,
      Object.assign(getConfig(), changes)
    );
  }

  // ---------- Account information ----------

  function current() {
    return account;
  }

  function currentId() {
    return account ? account.id : "";
  }

  function all() {
    return account ? [account] : [];
  }

  // These functions remain temporarily for compatibility.
  // Account creation and authentication now happen through Supabase.

  function signIn() {
    console.warn("Use the Supabase login page to sign in.");
  }

  function createStudent() {
    throw new Error("Student accounts must be created through Supabase.");
  }

  function adminSignIn() {
    return false;
  }

  // Update the display name in the local profile immediately.
  // Then save it to Supabase.
  function rename(id, newName) {
    const clean = String(newName || "").trim().slice(0, 40);

    if (!clean || !account || id !== account.id) {
      return "";
    }

    account.name = clean;
    account.display_name = clean;

    supabase
      .from("profiles")
      .update({ display_name: clean })
      .eq("id", account.id)
      .then(function (result) {
        if (result.error) {
          console.error("Could not update display name:", result.error);
        }
      });

    renderAccountBox();

    return clean;
  }

  function deleteAccount() {
    console.warn("Account deletion must be handled securely on the server.");
  }

  
  // ---------- Student data ----------

  function loadData(name) {
    if (!DATA_NAMES.includes(name)) {
      return null;
    }

    return read(key(name), null);
  }

  // Save locally first, then synchronize with Supabase.
  function saveData(name, value) {
    if (!account || !DATA_NAMES.includes(name)) {
      console.error("Cannot save student data:", name);
      return Promise.resolve(false);
    }

    cloudData[name] = value;
    write(key(name), value);

    saveQueue = saveQueue.then(async function () {
      const result = await supabase
        .from("student_data")
        .upsert(
          {
            user_id: account.id,
            data: cloudData,
            updated_at: new Date().toISOString()
          },
          { onConflict: "user_id" }
        );

      if (result.error) {
        console.error("Cloud data save failed:", result.error);
        return false;
      }

      return true;
    });

    return saveQueue;
  }

  // Delete a category from both local storage and Supabase.
  function deleteData(name) {
    if (!account || !DATA_NAMES.includes(name)) {
      console.error("Cannot delete student data:", name);
      return Promise.resolve(false);
    }

    delete cloudData[name];

    try {
      localStorage.removeItem(key(name));
    } catch (error) {
      console.warn("Could not remove local data:", error);
    }

    saveQueue = saveQueue.then(async function () {
      const result = await supabase
        .from("student_data")
        .upsert(
          {
            user_id: account.id,
            data: cloudData,
            updated_at: new Date().toISOString()
          },
          { onConflict: "user_id" }
        );

      if (result.error) {
        console.error("Cloud data deletion failed:", result.error);
        return false;
      }

      return true;
    });

    return saveQueue;
  }

  // ---------- Old data migration ----------

  function findOldAccountIds() {
    const ids = [];

    try {
      const currentOldId = localStorage.getItem(
        "cognitiveCurrentAccount"
      );

      if (currentOldId) ids.push(currentOldId);

      const oldAccounts = read("cognitiveAccounts", {});

      if (Array.isArray(oldAccounts.list)) {
        oldAccounts.list.forEach(function (oldAccount) {
          if (!oldAccount.isAdmin && oldAccount.id) {
            ids.push(oldAccount.id);
          }
        });
      }
    } catch (error) {
      console.warn("Could not inspect old accounts:", error);
    }

    // Include the common original local account ID.
    ids.push("student-1");

    return [...new Set(ids)];
  }

  function findOldData(name) {
    const oldIds = findOldAccountIds();

    for (const oldId of oldIds) {
      const oldValue = read("acct:" + oldId + ":" + name, null);

      if (oldValue !== null) {
        return oldValue;
      }
    }

    // Also check the original pre-account storage format.
    return read(name, null);
  }

  async function initializeStudentData() {
    const result = await supabase
      .from("student_data")
      .select("data")
      .eq("user_id", account.id)
      .maybeSingle();

    if (result.error) {
      throw result.error;
    }

    const rowExists = Boolean(result.data);
    cloudData =
      result.data && result.data.data &&
      typeof result.data.data === "object"
        ? result.data.data
        : {};

    let migrationNeeded = false;

    // Preserve existing cloud values.
    // Only fill in missing categories from old local storage.
    DATA_NAMES.forEach(function (name) {
      if (
        !Object.prototype.hasOwnProperty.call(cloudData, name)
      ) {
        const oldValue = findOldData(name);

        if (oldValue !== null) {
          cloudData[name] = oldValue;
          migrationNeeded = true;
        }
      }
    });

    if (!rowExists || migrationNeeded) {
      const saveResult = await supabase
        .from("student_data")
        .upsert(
          {
            user_id: account.id,
            data: cloudData,
            updated_at: new Date().toISOString()
          },
          { onConflict: "user_id" }
        );

      if (saveResult.error) {
        throw saveResult.error;
      }
    }

    // Populate the local cache for the existing application scripts.
    DATA_NAMES.forEach(function (name) {
      if (
        Object.prototype.hasOwnProperty.call(cloudData, name)
      ) {
        write(key(name), cloudData[name]);
      }
    });
  }

  // ---------- Sidebar account box ----------

  function renderAccountBox() {
    const sidebar = document.querySelector(".sidebar");

    if (!sidebar || !account) return;

    const oldBox = sidebar.querySelector(".account-box");

    if (oldBox) oldBox.remove();

    const box = document.createElement("div");
    box.className = "account-box";

    const name = document.createElement("div");
    name.className = "account-name";
    name.textContent = account.name;
    box.appendChild(name);

    if (account.isAdmin) {
      const link = document.createElement("a");

      link.className =
        "nav-link" +
        (window.location.pathname.includes("admin.html")
          ? " active"
          : "");

      link.href = "admin.html";
      link.textContent = "Admin controls";

      box.appendChild(link);
    }

    const out = document.createElement("button");
    out.type = "button";
    out.className = "logout";
    out.textContent = "Log out";

    out.addEventListener("click", async function () {
      out.disabled = true;

      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Sign-out failed:", error);
        out.disabled = false;
        return;
      }

      window.location.href = "login.html";
    });

    box.appendChild(out);
    sidebar.appendChild(box);
  }

  // ---------- Supabase initialization ----------

  async function initialize() {
    if (!supabase) {
      throw new Error("Supabase client was not initialized.");
    }

    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    const session = data.session;

    if (!session) {
      window.location.replace("login.html");
      return null;
    }

    // Retrieve the student's profile.
    const profileResult = await supabase
      .from("profiles")
      .select("id, username, display_name, role")
      .eq("id", session.user.id)
      .single();

    if (profileResult.error) {
      throw profileResult.error;
    }

    const profile = profileResult.data;

    account = {
      id: profile.id,
      username: profile.username,
      name: profile.display_name || profile.username,
      display_name: profile.display_name,
      role: profile.role,
      isAdmin: profile.role === "admin"
    };

    // Retrieve cloud data and migrate old local data if necessary.
    await initializeStudentData();

    return account;
  }

  // The application loader waits for this Promise.
  const ready = initialize();

  // ---------- Public API ----------

  window.Auth = {
    saveData: saveData,
    ready: ready,
    current: current,
    currentId: currentId,
    all: all,
    key: key,
    signIn: signIn,
    signOut: function () {
      return supabase.auth.signOut();
    },
    createStudent: createStudent,
    adminSignIn: adminSignIn,
    rename: rename,
    deleteAccount: deleteAccount,
    getConfig: getConfig,
    setConfig: setConfig,
    getPrefs: getPrefs,
    setPrefs: setPrefs,
    loadData: loadData,
saveData: saveData,
deleteData: deleteData,
renderAccountBox: renderAccountBox
  };
})();
