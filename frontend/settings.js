
(() => {
    "use strict";

    const API = window.QUIZ_CONFIG?.apiBaseUrl;
    const $ = id => document.getElementById(id);

    const getToken = () => localStorage.getItem("qm_token");

    // API REQUEST
    async function request(endpoint, options = {}) {
        const response = await fetch(`${API}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`,
                ...(options.headers || {})
            }
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || data.success === false) {
            throw new Error(data.message || "Request failed.");
        }

        return data;
    }

    // LOAD PROFILE DETAILS
    async function loadProfile() {
        if (!$("setName") || !$("setEmail")) return;

        try {
            const data = await request("/auth/me");

            $("setName").value = data.user.name;
            $("setEmail").value = data.user.email;

            localStorage.setItem("qm_name", data.user.name);
            localStorage.setItem("qm_user", data.user.email);
            localStorage.setItem(
                "qm_currentUser",
                JSON.stringify(data.user)
            );

        } catch (error) {
            alert(error.message);
        }
    }

    // SAVE PROFILE
    const profileForm = $("profileForm");

    if (profileForm) {
        profileForm.addEventListener("submit", async event => {
            event.preventDefault();

            const name = $("setName").value.trim();
            const email = $("setEmail").value.trim();

            if (!name || !email) {
                return alert("Please enter your name and email.");
            }

            try {
                const data = await request("/auth/profile", {
                    method: "PATCH",
                    body: JSON.stringify({ name, email })
                });

                $("setName").value = data.user.name;
                $("setEmail").value = data.user.email;

                localStorage.setItem("qm_name", data.user.name);
                localStorage.setItem("qm_user", data.user.email);
                localStorage.setItem(
                    "qm_currentUser",
                    JSON.stringify(data.user)
                );

                alert(data.message || "Profile updated successfully!");

            } catch (error) {
                alert(error.message);
            }
        });
    }

    // THEME
    const darkToggle = $("darkToggle");

    if (darkToggle) {
        darkToggle.checked = window.QMTheme?.get() === "dark";

        darkToggle.addEventListener("change", () => {
            const theme = darkToggle.checked ? "dark" : "light";

            if (window.QMTheme) {
                window.QMTheme.set(theme);
            } else {
                localStorage.setItem("qm_theme", theme);
            }
        });
    }

    // SOUND
    const soundToggle = $("soundToggle");

    if (soundToggle) {
        soundToggle.checked =
            localStorage.getItem("soundToggle") !== "false";

        soundToggle.addEventListener("change", () => {
            localStorage.setItem(
                "soundToggle",
                String(soundToggle.checked)
            );
        });
    }

    // SHUFFLE
    const shuffleToggle = $("shuffleToggle");

    if (shuffleToggle) {
        shuffleToggle.checked =
            localStorage.getItem("shuffleToggle") !== "false";

        shuffleToggle.addEventListener("change", () => {
            localStorage.setItem(
                "shuffleToggle",
                String(shuffleToggle.checked)
            );
        });
    }

    // CHANGE PASSWORD
    const passwordForm = $("changePasswordForm");

    if (passwordForm) {
        passwordForm.addEventListener("submit", async event => {
            event.preventDefault();

            const currentPassword = $("currentPw").value;
            const newPassword = $("newPw").value;

            if (!currentPassword || !newPassword) {
                return alert("Enter both passwords.");
            }

            if (newPassword.length < 8) {
                return alert("New password must contain at least 8 characters.");
            }

            try {
                const data = await request("/auth/password", {
                    method: "PATCH",
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                });

                alert(data.message || "Password updated successfully!");

                $("currentPw").value = "";
                $("newPw").value = "";

            } catch (error) {
                alert(error.message);
            }
        });
    }

    // DELETE QUIZ HISTORY
    const clearHistory = $("clearHistory");

    if (clearHistory) {
        clearHistory.addEventListener("click", async () => {
            if (!confirm("Delete all your quiz history permanently?")) {
                return;
            }

            try {
                const data = await request("/results/my-data", {
                    method: "DELETE"
                });

                localStorage.removeItem("qm_history");
                localStorage.removeItem("qm_result");

                alert(data.message || "Quiz history deleted.");

            } catch (error) {
                alert(error.message);
            }
        });
    }

    // LOGOUT
    const logoutBtn = $("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            if (window.QMAuth) {
                window.QMAuth.logout();
            } else {
                localStorage.removeItem("qm_token");
                localStorage.removeItem("qm_user");
                localStorage.removeItem("qm_name");
                localStorage.removeItem("qm_currentUser");
                localStorage.removeItem("qm_loggedIn");

                window.location.replace("login.html");
            }
        });
    }

    // DELETE ACCOUNT
    const deleteAccountBtn = $("deleteAccountBtn");

    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", async () => {
            const password = prompt(
                "Enter your password to permanently delete your account:"
            );

            if (!password) return;

            if (!confirm("This action cannot be undone. Continue?")) {
                return;
            }

            try {
                const data = await request("/auth/account", {
                    method: "DELETE",
                    body: JSON.stringify({ password })
                });

                alert(data.message || "Account deleted.");

                if (window.QMAuth) {
                    window.QMAuth.clearUser();
                } else {
                    localStorage.clear();
                }

                window.location.replace("register.html");

            } catch (error) {
                alert(error.message);
            }
        });
    }

    // LOAD USER DETAILS WHEN PAGE OPENS
    if (!API) {
        console.error("QUIZ_CONFIG not found. Check config.js.");
        return;
    }

    loadProfile();

})();
