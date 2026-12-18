
(() => {
    "use strict";

    // =====================================
    // CONFIGURATION
    // =====================================

    const API = window.QUIZ_CONFIG?.apiBaseUrl;
    const TOKEN_KEY = "qm_token";

    if (!API) {
        console.error("QUIZ_CONFIG not found. Load config.js before auth.js.");
        return;
    }

    // =====================================
    // GET TOKEN
    // =====================================

    const getToken = () => {
        return localStorage.getItem(TOKEN_KEY);
    };

    // =====================================
    // SAVE USER DETAILS
    // =====================================

    const saveUser = (token, user) => {
        if (!token || !user) {
            throw new Error("Invalid authentication response.");
        }

        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem("qm_user", user.email);
        localStorage.setItem("qm_name", user.name);
        localStorage.setItem("qm_currentUser", JSON.stringify(user));
        localStorage.setItem("qm_loggedIn", "true");
    };

    // =====================================
    // CLEAR USER DETAILS
    // =====================================

    const clearUser = () => {
        [
            "qm_token",
            "qm_user",
            "qm_name",
            "qm_currentUser",
            "qm_loggedIn"
        ].forEach(key => {
            localStorage.removeItem(key);
        });
    };

    // =====================================
    // SHOW MESSAGE
    // =====================================

    function showMessage(message) {
        alert(message);
    }

    // =====================================
    // API REQUEST
    // =====================================

    async function apiRequest(endpoint, options = {}) {
        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        const token = getToken();

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${API}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || data.success === false) {
            throw new Error(
                data.message || `Request failed (${response.status}).`
            );
        }

        return data;
    }

    // =====================================
    // LOGIN
    // =====================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async event => {
            event.preventDefault();

            const email = document.getElementById("loginEmail")?.value.trim();
            const password = document.getElementById("loginPassword")?.value;

            if (!email || !password) {
                return showMessage("Please enter email and password.");
            }

            const submitButton = loginForm.querySelector('[type="submit"]');

            try {
                if (submitButton) submitButton.disabled = true;

                const data = await apiRequest("/auth/login", {
                    method: "POST",
                    body: JSON.stringify({
                        email,
                        password
                    })
                });

                saveUser(data.token, data.user);

                showMessage(data.message || "Login successful!");

                window.location.replace("index.html");

            } catch (error) {
                showMessage(error.message);

            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // =====================================
    // REGISTER
    // =====================================

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async event => {
            event.preventDefault();

            const name = document.getElementById("regName")?.value.trim();
            const email = document.getElementById("regEmail")?.value.trim();
            const password = document.getElementById("regPassword")?.value;
            const confirmPassword = document.getElementById("regConfirm")?.value;
            const agreeTerms = document.getElementById("agreeTerms")?.checked;

            if (!name || !email || !password || !confirmPassword) {
                return showMessage("Please fill in all fields.");
            }

            if (password.length < 8) {
                return showMessage(
                    "Password must contain at least 8 characters."
                );
            }

            if (password !== confirmPassword) {
                return showMessage("Passwords do not match.");
            }

            if (!agreeTerms) {
                return showMessage("Please agree to the Terms.");
            }

            const submitButton = registerForm.querySelector('[type="submit"]');

            try {
                if (submitButton) submitButton.disabled = true;

                const data = await apiRequest("/auth/register", {
                    method: "POST",
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                });

                saveUser(data.token, data.user);

                showMessage(data.message || "Registration successful!");

                window.location.replace("index.html");

            } catch (error) {
                showMessage(error.message);

            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // =====================================
    // LOGOUT
    // =====================================

    async function logout() {
        try {
            if (getToken()) {
                await apiRequest("/auth/logout", {
                    method: "POST"
                });
            }

        } catch (error) {
            console.error("Logout error:", error.message);

        } finally {
            clearUser();
            window.location.replace("login.html");
        }
    }

    // =====================================
    // LOGOUT BUTTONS
    // =====================================

    document.querySelectorAll(".logoutBtn, [data-logout]")
        .forEach(button => {
            button.addEventListener("click", event => {
                event.preventDefault();
                logout();
            });
        });

    // =====================================
    // UPDATE NAVIGATION AUTH DISPLAY
    // =====================================

    const authAction = document.getElementById("authAction");
    const authLabel = document.getElementById("authLabel");
    const authIcon = document.getElementById("authIcon");

    if (authAction && authLabel && authIcon) {

        if (getToken()) {
            authAction.href = "#";
            authLabel.textContent = "Logout";
            authIcon.className = "fa-solid fa-right-from-bracket";

            authAction.addEventListener("click", event => {
                event.preventDefault();
                logout();
            });

        } else {
            authAction.href = "login.html";
            authLabel.textContent = "Login";
            authIcon.className = "fa-solid fa-right-to-bracket";
        }
    }

    // =====================================
    // PASSWORD VISIBILITY
    // =====================================

    document.querySelectorAll(".togglePw").forEach(button => {
        button.addEventListener("click", () => {

            const targetId = button.dataset.target;

            const input = targetId
                ? document.getElementById(targetId)
                : button.parentElement.querySelector("input");

            if (!input) return;

            const isPassword = input.type === "password";

            input.type = isPassword ? "text" : "password";

            button.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );

            const icon = button.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-eye", !isPassword);
                icon.classList.toggle("fa-eye-slash", isPassword);
            }
        });
    });

    // =====================================
    // PROTECT PAGES
    // =====================================

    const protectedPages = [
        "quiz.html",
        "settings.html",
        "QuizCompleted.html"
    ];

    const currentPage = window.location.pathname
        .split("/")
        .pop();

    if (protectedPages.includes(currentPage) && !getToken()) {
        window.location.replace("login.html");
        return;
    }

    // =====================================
    // EXPOSE AUTH FUNCTIONS
    // =====================================

    window.QMAuth = {
        getToken,
        saveUser,
        clearUser,
        logout,
        apiRequest,
        isLoggedIn: () => Boolean(getToken())
    };

})();
