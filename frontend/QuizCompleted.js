
(() => {
    "use strict";

    const API = window.QUIZ_CONFIG?.apiBaseUrl;
    const $ = id => document.getElementById(id);

    // GET SAVED RESULT
    let result;

    try {
        result = JSON.parse(localStorage.getItem("qm_result") || "null");
    } catch {
        result = null;
    }

    if (!result) {
        alert("No quiz result found. Please attempt a quiz first.");
        window.location.replace("index.html");
        return;
    }

    // RESULT VALUES
    const total = Number(result.total ?? 15);
    const correct = Number(result.correct ?? 0);
    const wrong = Number(result.wrong ?? 0);
    const skipped = Number(result.skipped ?? 0);
    const percentage = Number(result.percentage ?? 0);
    const timeSeconds = Number(result.timeSeconds ?? 0);

    // UPDATE HTML
    function setText(id, value) {
        const element = $(id);

        if (element) {
            element.textContent = value;
        }
    }

    // FORMAT TIME
    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
    }

    // DISPLAY MAIN SCORE
    setText("correctCount", correct);
    setText("totalQuestions", total);
    setText("percentValue", `${percentage}%`);
    setText("timeTaken", formatTime(timeSeconds));

    // DISPLAY STATISTICS
    setText("statCorrect", correct);
    setText("statWrong", wrong);
    setText("statSkipped", skipped);

    setText(
        "statCorrectPct",
        `${Math.round((correct / total) * 100)}%`
    );

    setText(
        "statWrongPct",
        `${Math.round((wrong / total) * 100)}%`
    );

    setText(
        "statSkippedPct",
        `${Math.round((skipped / total) * 100)}%`
    );

    // RESULT MESSAGE
    let title = "Keep Practicing!";
    let message = "Every attempt makes you better.";

    if (percentage >= 90) {
        title = "Excellent!";
        message = "Outstanding performance!";
    } else if (percentage >= 75) {
        title = "Great Job!";
        message = "Well done! Keep it up!";
    } else if (percentage >= 50) {
        title = "Good Work!";
        message = "Keep improving!";
    }

    setText("awardTitle", title);
    setText("awardText", message);

    // BEST RESULT
    function displayBestResult() {
        const previousBest = Number(
            localStorage.getItem("qm_bestScore") || 0
        );

        const best = Math.max(previousBest, percentage);

        localStorage.setItem("qm_bestScore", String(best));

        setText("previousBest", `Best Score: ${best}%`);
    }

    displayBestResult();

    // AUTHORIZATION HEADER
    function getAuthHeaders() {
        const token = localStorage.getItem("qm_token");

        return token
            ? { Authorization: `Bearer ${token}` }
            : {};
    }

    // LOAD QUIZ HISTORY
    async function loadHistory() {
        const historyList = $("historyList");

        if (!historyList) return;

        if (!API) {
            historyList.textContent = "API configuration not found.";
            return;
        }

        try {
            const response = await fetch(`${API}/results`, {
                headers: getAuthHeaders()
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load history.");
            }

            historyList.innerHTML = "";

            if (!Array.isArray(data.results) || data.results.length === 0) {
                historyList.textContent = "No quiz history available.";
                return;
            }

            data.results.forEach(item => {
                const li = document.createElement("li");
                li.className = "history-item";

                const date = item.created_at
                    ? new Date(item.created_at).toLocaleDateString()
                    : "Date unavailable";

                const itemTotal = Number(item.total || 0);
                const itemCorrect = Number(item.correct || 0);

                const itemPercentage = itemTotal > 0
                    ? Math.round((itemCorrect / itemTotal) * 100)
                    : 0;

                li.textContent =
                    `${date} | Score: ${itemCorrect}/${itemTotal} | ${itemPercentage}%`;

                historyList.appendChild(li);
            });

        } catch (error) {
            historyList.textContent = error.message;
        }
    }

    // HISTORY PANEL
    const scoresPanel = $("scoresPanel");
    const viewScores = $("viewScores");
    const closeScores = $("closeScores");

    if (viewScores && scoresPanel) {
        viewScores.addEventListener("click", () => {
            scoresPanel.hidden = false;
            loadHistory();
        });
    }

    if (closeScores && scoresPanel) {
        closeScores.addEventListener("click", () => {
            scoresPanel.hidden = true;
        });
    }

    // CLEAR QUIZ HISTORY
    const clearHistory = $("clearHistory");

    if (clearHistory) {
        clearHistory.addEventListener("click", async () => {
            const confirmed = confirm(
                "Are you sure you want to delete all your quiz history?"
            );

            if (!confirmed) return;

            try {
                const response = await fetch(`${API}/results/my-data`, {
                    method: "DELETE",
                    headers: getAuthHeaders()
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Unable to delete history.");
                }

                historyListClear();

                alert(data.message || "Quiz history deleted successfully.");

            } catch (error) {
                alert(error.message);
            }
        });
    }

    function historyListClear() {
        const historyList = $("historyList");

        if (historyList) {
            historyList.textContent = "No quiz history available.";
        }
    }

    // SHARE RESULT
    const shareButton = $("shareResult");

    if (shareButton) {
        shareButton.addEventListener("click", async () => {
            const shareText =
                `I scored ${correct}/${total} (${percentage}%) in Quiz Master!`;

            if (navigator.share) {
                try {
                    await navigator.share({
                        title: "My Quiz Result",
                        text: shareText
                    });
                } catch (error) {
                    if (error.name !== "AbortError") {
                        alert("Unable to share result.");
                    }
                }
            } else {
                try {
                    await navigator.clipboard.writeText(shareText);
                    alert("Result copied!");
                } catch {
                    alert(shareText);
                }
            }
        });
    }

    // FOOTER SCORE
    const footerLabel = document.querySelector(".footerLabel");

    if (footerLabel) {
        footerLabel.textContent = `Your score: ${correct}/${total}`;
    }

    // LOAD HISTORY
    loadHistory();

})();
