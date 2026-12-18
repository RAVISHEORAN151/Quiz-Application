
(() => {
    "use strict";

    const API = window.QUIZ_CONFIG?.apiBaseUrl;
    const leaderboardBody = document.getElementById("leaderboardBody");

    async function loadLeaderboard() {
        try {
            if (!API) {
                throw new Error("API configuration not found.");
            }

            if (!leaderboardBody) {
                throw new Error("Leaderboard table body not found.");
            }

            const token = localStorage.getItem("qm_token");

            if (!token) {
                throw new Error("Please log in to view the leaderboard.");
            }

            leaderboardBody.innerHTML = `
                <tr>
                    <td colspan="4">Loading leaderboard...</td>
                </tr>
            `;

            const response = await fetch(`${API}/results/leaderboard`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load leaderboard."
                );
            }

            const players = data.leaderboard || data.results || [];

            leaderboardBody.innerHTML = "";

            if (!Array.isArray(players) || players.length === 0) {
                leaderboardBody.innerHTML = `
                    <tr>
                        <td colspan="4">No leaderboard records available yet.</td>
                    </tr>
                `;
                return;
            }

            players.forEach((player, index) => {

                // PLAYER NAME
                const name = document.createElement("td");
                name.textContent =
                    player.name || player.username || "Player";

                // CORRECT ANSWERS
                const correct = Number(
                    player.correct ?? player.bestScore ?? player.best_score ?? 0
                );

                // TOTAL QUESTIONS
                const total = Number(
                    player.total ?? player.totalQuestions ?? 15
                );

                // SCORE
                const score = document.createElement("td");
                score.textContent = `${correct}/${total}`;

                // PERCENTAGE
                const percentage = document.createElement("td");

                const percent = total > 0
                    ? Math.round((correct / total) * 100)
                    : 0;

                percentage.textContent = `${percent}%`;

                // RANK
                const rank = document.createElement("td");
                rank.textContent = index + 1;

                // TABLE ROW
                const row = document.createElement("tr");

                row.append(
                    rank,
                    name,
                    score,
                    percentage
                );

                leaderboardBody.appendChild(row);
            });

        } catch (error) {

            leaderboardBody.innerHTML = "";

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = error.message;

            row.appendChild(cell);
            leaderboardBody.appendChild(row);

            console.error("Leaderboard error:", error);
        }
    }

    loadLeaderboard();

})();
