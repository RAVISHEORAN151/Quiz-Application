
(() => {
    "use strict";

    const API = window.QUIZ_CONFIG?.apiBaseUrl;

    // =====================================
    // AUTHENTICATION
    // =====================================

    const authAction = document.getElementById("authAction");
    const authLabel = document.getElementById("authLabel");
    const authIcon = document.getElementById("authIcon");

    const token = localStorage.getItem("qm_token");

    if (authAction && authLabel && authIcon) {

        if (token) {
            authAction.href = "#";
            authLabel.textContent = "Logout";
            authIcon.className = "fa-solid fa-right-from-bracket";

            authAction.addEventListener("click", event => {
                event.preventDefault();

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

        } else {
            authAction.href = "login.html";
            authLabel.textContent = "Login";
            authIcon.className = "fa-solid fa-right-to-bracket";
        }
    }

    // =====================================
    // API REQUEST
    // =====================================

    if (!token || !API) return;

    async function getData(endpoint) {
        const response = await fetch(`${API}${endpoint}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load data.");
        }

        return data;
    }

    function setText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    // =====================================
    // LOAD QUIZ SUMMARY
    // =====================================

    async function loadSummary() {
        try {
            const data = await getData("/results/summary");
            const summary = data.summary;

            setText("totalQuizzes", summary.totalQuizzes);
            setText("totalCorrect", summary.totalCorrect);
            setText("totalWrong", summary.totalWrong);
            setText("totalSkipped", summary.totalSkipped);
            setText("bestScore", `${summary.bestScore}%`);
            setText("averageScore", `${summary.averageScore}%`);

            setText(
                "highScoreText",
                summary.totalQuizzes > 0
                    ? `High Score: ${summary.bestScore}%`
                    : "Start playing"
            );

            if (summary.lastPlayed) {
                const lastPlayed = new Date(summary.lastPlayed);

                const formattedDate = lastPlayed.toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                });

                setText("lastPlayedText", `Last played: ${formattedDate}`);
            } else {
                setText("lastPlayedText", "Last played: —");
            }

        } catch (error) {
            console.error("Summary:", error.message);
        }
    }

    // =====================================
    // LOAD LEADERBOARD
    // =====================================

    async function loadLeaderboard() {
        const container = document.getElementById("leaderboardList");

        if (!container) return;

        try {
            const data = await getData("/results/leaderboard");

            container.innerHTML = "";

            data.leaderboard.forEach((user, index) => {
                const row = document.createElement("div");
                row.className = "leaderboard-item";

                const name = document.createElement("span");
                name.textContent = `${index + 1}. ${user.name}`;

                const score = document.createElement("span");
                score.textContent = `${user.percentage}%`;

                row.append(name, score);
                container.appendChild(row);
            });

            if (!data.leaderboard.length) {
                container.textContent = "No leaderboard data yet.";
            }

        } catch (error) {
            container.textContent = error.message;
        }
    }

    loadSummary();
    loadLeaderboard();

})();
