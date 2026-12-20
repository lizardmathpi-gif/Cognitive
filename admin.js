(function () {
  const auth = window.Auth;
  const supabase = window.supabaseClient;
  const enrollmentStat = document.querySelector("#stat-enrollment");

  async function initializeAdmin() {
    await auth.ready;

    const me = auth.current();

    if (!me || !me.isAdmin) {
      window.location.replace("index.html");
      return;
    }
    async function loadRegisteredAccounts() {
  const { data, error } = await supabase.rpc(
    "admin_registered_account_count"
  );

  if (error) {
    console.error("Could not load registered accounts:", error);
    enrollmentStat.textContent = "—";
    return;
  }

  enrollmentStat.textContent = Number(data ?? 0).toLocaleString();
}

await loadRegisteredAccounts();
window.setInterval(loadRegisteredAccounts, 60000);

    const el = {
      search: document.querySelector("#student-search"),
      totalStudents: document.querySelector("#total-students"),
      totalGems: document.querySelector("#total-gems"),
      selectedName: document.querySelector("#selected-name"),
      selectedBalance: document.querySelector("#selected-balance"),
      modeAdd: document.querySelector("#mode-add"),
      modeRemove: document.querySelector("#mode-remove"),
      amount: document.querySelector("#gem-amount"),
      apply: document.querySelector("#apply-gems"),
      message: document.querySelector("#admin-message"),
      list: document.querySelector("#student-list"),
      count: document.querySelector("#list-count")
    };

    if (Object.values(el).some(function (node) { return !node; })) {
      console.error("Student management elements are missing from admin.html.");
      return;
    }

    const state = {
      students: [],
      selectedId: null,
      mode: "add"
    };

    function say(text) {
      el.message.textContent = text;
    }

    function nameOf(student) {
      return student.display_name || student.username || "Unnamed student";
    }

    function gems(student) {
      return Number(student.gem_balance) || 0;
    }

    function selectedStudent() {
      return state.students.find(function (s) {
        return s.id === state.selectedId;
      }) || null;
    }

    function sortedStudents() {
      return state.students.slice().sort(function (a, b) {
        return nameOf(a).localeCompare(nameOf(b), undefined, { sensitivity: "base" });
      });
    }

    function filteredStudents() {
      const query = el.search.value.trim().toLowerCase();
      const all = sortedStudents();

      if (!query) return all;

      return all.filter(function (s) {
        return (
          nameOf(s).toLowerCase().includes(query) ||
          String(s.username || "").toLowerCase().includes(query)
        );
      });
    }

    function renderSummary() {
      const total = state.students.reduce(function (sum, s) {
        return sum + gems(s);
      }, 0);

      el.totalStudents.textContent = state.students.length.toLocaleString();
      el.totalGems.textContent = total.toLocaleString();
    }

    function renderSelected() {
      const student = selectedStudent();

      if (!student) {
        el.selectedName.textContent = "None selected";
        el.selectedBalance.textContent = "Choose a student from the list below.";
      } else {
        el.selectedName.textContent = nameOf(student);
        el.selectedBalance.textContent =
          "Current balance: " + gems(student).toLocaleString() + " gems";
      }

      el.modeAdd.classList.toggle("active", state.mode === "add");
      el.modeRemove.classList.toggle("active", state.mode === "remove");
      el.modeAdd.setAttribute("aria-pressed", String(state.mode === "add"));
      el.modeRemove.setAttribute("aria-pressed", String(state.mode === "remove"));
      el.apply.textContent = state.mode === "add" ? "Add gems" : "Remove gems";
      el.apply.disabled = !student;
    }

    function renderList() {
      const visible = filteredStudents();

      el.list.innerHTML = "";
      el.count.textContent = state.students.length
        ? "(" + visible.length + " of " + state.students.length + ")"
        : "";

      if (!visible.length) {
        const empty = document.createElement("p");
        empty.className = "table-empty";
        empty.textContent = state.students.length
          ? "No students match your search."
          : "No student accounts found.";
        el.list.appendChild(empty);
        return;
      }

      visible.forEach(function (student) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "student-row";
        row.setAttribute("role", "row");

        if (student.id === state.selectedId) {
          row.classList.add("selected");
        }

        const name = document.createElement("span");
        name.className = "cell-name";
        name.textContent = nameOf(student);

        const username = document.createElement("span");
        username.className = "cell-username";
        username.textContent = student.username ? "@" + student.username : "—";

        const balance = document.createElement("span");
        balance.className = "cell-gems";
        balance.textContent = gems(student).toLocaleString();

        row.append(name, username, balance);

        row.addEventListener("click", function () {
          state.selectedId = student.id;
          say("");
          renderSelected();
          renderList();
          el.amount.focus();
        });

        el.list.appendChild(row);
      });
    }

    function renderAll() {
      renderSummary();
      renderSelected();
      renderList();
    }

    async function loadStudents() {
      const { data, error } = await supabase.rpc("admin_list_students");

      if (error) {
        console.error("Could not load students:", error);
        el.list.innerHTML = "";
        const failed = document.createElement("p");
        failed.className = "table-empty";
        failed.textContent = "Could not load students: " + error.message;
        el.list.appendChild(failed);
        return;
      }

      state.students = data || [];

      if (state.selectedId && !selectedStudent()) {
        state.selectedId = null;
      }

      renderAll();
    }

    function setMode(mode) {
      state.mode = mode;
      say("");
      renderSelected();
    }

    el.modeAdd.addEventListener("click", function () { setMode("add"); });
    el.modeRemove.addEventListener("click", function () { setMode("remove"); });
    el.search.addEventListener("input", renderList);

    el.apply.addEventListener("click", async function () {
      const student = selectedStudent();
      const gemAmount = Math.floor(Number(el.amount.value));

      if (!student) {
        say("Select a student first.");
        return;
      }

      if (!Number.isSafeInteger(gemAmount) || gemAmount <= 0) {
        say("Enter a positive whole number of gems.");
        return;
      }

      if (state.mode === "remove" && gemAmount > gems(student)) {
        say(nameOf(student) + " only has " + gems(student).toLocaleString() + " gems.");
        return;
      }

      const change = state.mode === "add" ? gemAmount : -gemAmount;

      el.apply.disabled = true;
      say(state.mode === "add" ? "Adding gems..." : "Removing gems...");

      const { data, error } = await supabase.rpc("admin_add_gems", {
        target_user_id: student.id,
        amount: change
      });

      if (error) {
        console.error("Could not change gems:", error);
        say("Could not update gems: " + error.message);
        el.apply.disabled = false;
        return;
      }

      el.amount.value = "";

      await loadStudents();

      say(
        (state.mode === "add" ? "Added " : "Removed ") +
        gemAmount.toLocaleString() + " gems " +
        (state.mode === "add" ? "to " : "from ") + nameOf(student) +
        ". New balance: " + Number(data).toLocaleString() + "."
      );
    });

    await loadStudents();
  }

  initializeAdmin().catch(function (error) {
    console.error("Admin initialization failed:", error);
  });
})();
