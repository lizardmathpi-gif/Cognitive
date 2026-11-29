
(function () {
  const supabase = window.supabaseClient;

  const form = document.querySelector("#auth-form");
  const usernameInput = document.querySelector("#username");
  const passwordInput = document.querySelector("#password");
  const displayNameInput = document.querySelector("#display-name");
  const submitButton = document.querySelector("#submit-button");
  const toggleButton = document.querySelector("#toggle-mode");
  const message = document.querySelector("#auth-message");

  let isRegistering = false;

  function updateMode() {
    if (isRegistering) {
      submitButton.textContent = "Create account";
      toggleButton.textContent = "Already have an account? Log in";
      displayNameInput.hidden = false;
      passwordInput.autocomplete = "new-password";
    } else {
      submitButton.textContent = "Log in";
      toggleButton.textContent = "Need an account? Sign up";
      displayNameInput.hidden = true;
      passwordInput.autocomplete = "current-password";
    }

    message.textContent = "";
  }

  toggleButton.addEventListener("click", function () {
    isRegistering = !isRegistering;
    updateMode();
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const displayName = displayNameInput.value.trim();

    message.textContent = "Please wait...";
    submitButton.disabled = true;

    try {
      const { data, error } = await supabase.functions.invoke(
        "username-auth",
        {
          body: {
            action: isRegistering ? "register" : "login",
            username: username,
            password: password,
            displayName: displayName
          }
        }
      );

      if (error) {
        let errorMessage = "Authentication failed.";

        try {
          const details = await error.context.json();
          if (details.error) errorMessage = details.error;
        } catch (_) {}

        throw new Error(errorMessage);
      }

      if (!data || !data.success || !data.session) {
        throw new Error(
          data?.error || "The server did not return a valid session."
        );
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });

      if (sessionError) throw sessionError;

      window.location.href = "index.html";

    } catch (error) {
      console.error("Login error:", error);
      message.textContent = error.message || "Something went wrong.";
    } finally {
      submitButton.disabled = false;
    }
  });

  updateMode();
})();
