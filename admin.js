
(function () {
  const auth = window.Auth;
  const supabase = window.supabaseClient;

  async function initializeAdmin() {
    await auth.ready;

    const me = auth.current();

    if (!me || !me.isAdmin) {
      window.location.replace("index.html");
      return;
    }

    const target = document.querySelector("#target");
    const amount = document.querySelector("#gem-amount");
    const addButton = document.querySelector("#add-gems");
    const studentList = document.querySelector("#student-list");
    const message = document.querySelector("#admin-message");

    if (!target || !amount || !addButton || !studentList || !message) {
      console.error("Student management elements are missing from admin.html.");
      return;
    }

    function say(text) {
      message.textContent = text;
    }

    async function loadStudents() {
      say("Loading students...");
      addButton.disabled = true;

      const { data, error } = await supabase.rpc("admin_list_students");

      if (error) {
        console.error("Could not load students:", error);
        say("Could not load students: " + error.message);
        return;
      }

      target.innerHTML = "";
      studentList.innerHTML = "";

      data.forEach(function (student) {
        const option = document.createElement("option");
        option.value = student.id;
        option.textContent =
          student.display_name || student.username;
        target.appendChild(option);

        const row = document.createElement("div");
        row.className = "admin-stat";

        const name = document.createElement("strong");
        name.textContent =
          student.display_name || student.username;

        const balance = document.createElement("span");
        balance.textContent =
          Number(student.gem_balance).toLocaleString() + " gems";

        row.append(name, balance);
        studentList.appendChild(row);
      });

      addButton.disabled = data.length === 0;

      say(data.length
        ? data.length + " students loaded."
        : "No student accounts found.");
    }

    addButton.addEventListener("click", async function () {
      const studentId = target.value;
      const gemAmount = Math.floor(Number(amount.value));

      if (!studentId) {
        say("Select a student first.");
        return;
      }

      if (!Number.isSafeInteger(gemAmount) || gemAmount <= 0) {
        say("Enter a positive whole number of gems.");
        return;
      }

      addButton.disabled = true;
      say("Adding gems...");

      const { data, error } = await supabase.rpc("admin_add_gems", {
        target_user_id: studentId,
        amount: gemAmount
      });

      if (error) {
        console.error("Could not add gems:", error);
        say("Could not add gems: " + error.message);
        addButton.disabled = false;
        return;
      }

      say("Successfully added " + gemAmount +
        " gems. New balance: " + Number(data).toLocaleString() + ".");

      await loadStudents();
    });

    await loadStudents();
  }

  initializeAdmin().catch(function (error) {
    console.error("Admin initialization failed:", error);
  });
})();
