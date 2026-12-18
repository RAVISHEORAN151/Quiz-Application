(() => {
    "use strict";

    const cfg = window.QUIZ_CONFIG || {};

    const API = cfg.apiBaseUrl || "http://localhost:5003/api";
    const TOTAL_QUESTIONS = cfg.totalQuestions || 15;
    const TOTAL_TIME = cfg.totalSeconds || 300;
    const RING_LENGTH = 439.82; // 2 * PI * 70 (matches CSS dasharray)

    const $ = selector => document.querySelector(selector);

    let questions = [];
    let currentQuestion = 0;
    let answers = [];
    let timeLeft = TOTAL_TIME;
    let timer = null;
    let submitting = false;

    const questionText = $("#questionText");
    const optionsContainer = $("#optionsBox");
    const nextButton = $("#nextBtn");
    const prevButton = $("#prevBtn");
    const skipButton = $("#skipBtn");

    function getToken() {
        return localStorage.getItem("qm_token");
    }

    async function fetchQuestions() {
        const response = await fetch(`${API}/questions`, {
            headers: { Authorization: `Bearer ${getToken()}` }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load questions.");
        }

        if (!Array.isArray(data.questions) ||
            data.questions.length !== TOTAL_QUESTIONS) {
            throw new Error(`The server did not return ${TOTAL_QUESTIONS} questions.`);
        }

        return data.questions;
    }

    function renderQuestion() {
        const question = questions[currentQuestion];
        if (!question) return;

        questionText.textContent = question.question;
        optionsContainer.innerHTML = "";

        const letters = ["A", "B", "C", "D", "E", "F"];

        question.options.forEach((optionText, index) => {
            const label = document.createElement("label");
            label.className = "option";

            const iconOption = document.createElement("div");
            iconOption.className = "iconOption";

            const badge = document.createElement("span");
            badge.className = "badge";
            badge.textContent = letters[index] || index + 1;

            const value = document.createElement("p");
            value.className = "optionValue";
            value.textContent = optionText;

            iconOption.append(badge, value);

            const input = document.createElement("input");
            input.type = "radio";
            input.name = "answer";
            input.className = "InputCheckbox";
            input.value = optionText;
            input.checked = answers[currentQuestion] === optionText;
            input.setAttribute("aria-label", `Option ${badge.textContent}`);

            input.addEventListener("change", () => {
                answers[currentQuestion] = optionText;
                updateProgress();
            });

            const check = document.createElement("span");
            check.className = "optionCheck";
            check.innerHTML = '<i class="fa-solid fa-check"></i>';

            label.append(iconOption, input, check);
            optionsContainer.appendChild(label);
        });

        updateNavigation();
        updateQuestionNumber();
        updateProgress();
        updateLiveScore();
    }

    function setButtonText(button, text) {
        const span = button.querySelector("span");
        if (span) span.textContent = text;
    }

    function updateNavigation() {
        if (prevButton) prevButton.disabled = currentQuestion === 0;

        if (nextButton) {
            const last = currentQuestion === TOTAL_QUESTIONS - 1;
            setButtonText(nextButton, last ? "Submit Quiz" : "Next Question");
        }
    }

    function updateQuestionNumber() {
        const number = $("#questionNumber");
        if (number) {
            number.textContent = String(currentQuestion + 1).padStart(2, "0");
        }
    }

    function updateProgress() {
        const attempted = answers.filter(a => a !== null).length;
        const percent = Math.round((attempted / TOTAL_QUESTIONS) * 100);

        const label = $("#progressLabel");
        if (label) label.textContent = `${attempted} / ${TOTAL_QUESTIONS}`;

        const pct = $("#progressPercentage");
        if (pct) pct.textContent = `${percent}%`;

        const bar = $("#progressBar");
        if (bar) bar.style.width = `${percent}%`;

        const container = $(".progressContainer");
        if (container) container.setAttribute("aria-valuenow", String(attempted));
    }

    function updateLiveScore() {
    const score = $("#liveScore");

    if (score) {
        const attempted = answers.filter(
            answer => answer !== null
        ).length;

        score.textContent = `${attempted}/${TOTAL_QUESTIONS}`;
    }
}

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function updateTimerDisplay() {
        const timerEl = $("#timer");
        if (timerEl) timerEl.textContent = formatTime(timeLeft);

        const elapsedEl = $("#elapsedTimer");
        if (elapsedEl) elapsedEl.textContent = formatTime(TOTAL_TIME - timeLeft);

        const ring = $("#timerProgress");
        if (ring) {
            const elapsedRatio = (TOTAL_TIME - timeLeft) / TOTAL_TIME;
            ring.style.strokeDashoffset = String(RING_LENGTH * elapsedRatio);
        }

        const circle = $("#timerCircle");
        if (circle) circle.classList.toggle("urgent", timeLeft <= 30);
    }

    function startTimer() {
        updateTimerDisplay();

        timer = setInterval(() => {
            timeLeft = Math.max(0, timeLeft - 1);
            updateTimerDisplay();

            if (timeLeft === 0) {
                clearInterval(timer);
                submitQuiz();
            }
        }, 1000);
    }

    function saveLocalResult(result) {
        localStorage.setItem("qm_result", JSON.stringify(result));
        localStorage.setItem("userAnswers", JSON.stringify(answers));
        localStorage.setItem("spendTime", String(TOTAL_TIME - timeLeft));
        localStorage.setItem("lastPlay", new Date().toISOString());
    }

    function setButtonsDisabled(disabled) {
        if (nextButton) nextButton.disabled = disabled;
        if (prevButton) prevButton.disabled = disabled || currentQuestion === 0;
        if (skipButton) skipButton.disabled = disabled;
    }

    async function submitQuiz() {
        if (submitting) return;
        submitting = true;

        if (timer) clearInterval(timer);
        setButtonsDisabled(true);

        const payload = {
            answers: questions.map((question, index) => ({
                questionId: question.id,
                selectedAnswer: answers[index]
            })),
            timeSeconds: TOTAL_TIME - timeLeft
        };

        try {
            const response = await fetch(`${API}/results`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not save quiz result.");
            }

            saveLocalResult(data.result);
            window.location.href = "QuizCompleted.html";

        } catch (error) {
            submitting = false;
            setButtonsDisabled(false);
            alert(error.message);
        }
    }

    nextButton?.addEventListener("click", () => {
        if (currentQuestion === TOTAL_QUESTIONS - 1) {
            if (confirm("Are you sure you want to submit the quiz?")) submitQuiz();
            return;
        }
        currentQuestion++;
        renderQuestion();
    });

    prevButton?.addEventListener("click", () => {
        if (currentQuestion > 0) {
            currentQuestion--;
            renderQuestion();
        }
    });

    skipButton?.addEventListener("click", () => {
        answers[currentQuestion] = null;

        if (currentQuestion < TOTAL_QUESTIONS - 1) {
            currentQuestion++;
            renderQuestion();
        } else {
            renderQuestion(); // clears the selection on the last question
        }
    });

    async function init() {
        if (!getToken()) {
            window.location.href = "login.html";
            return;
        }

        if (!questionText || !optionsContainer) return;

        try {
            questionText.textContent = "Loading questions...";
            questions = await fetchQuestions();
            answers = Array(TOTAL_QUESTIONS).fill(null);

            renderQuestion();
            startTimer();
        } catch (error) {
            questionText.textContent = error.message;
        }
    }

    init();
})();