
(() => {
    "use strict";

    const API = window.QUIZ_CONFIG?.apiBaseUrl;
    const TOKEN_KEY = "qm_token";

    const $ = id => document.getElementById(id);

    const loadingMessage = $("loadingMessage");
    const errorMessage = $("errorMessage");
    const noResultMessage = $("noResultMessage");
    const resultContent = $("resultContent");
    const answersContainer = $("answersContainer");

    // Set text safely
    function setText(id, value) {
        const element = $(id);

        if (element) {
            element.textContent = value;
        }
    }

    // Normalize values
    function norm(value) {
        return String(value ?? "").trim().toLowerCase();
    }

    // Format date
    function formatDate(date) {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // Format time
    function formatTime(seconds) {
        const total = Number(seconds) || 0;

        const minutes = Math.floor(total / 60);
        const remainingSeconds = total % 60;

        return minutes === 0
            ? `${remainingSeconds} sec`
            : `${minutes} min ${remainingSeconds} sec`;
    }

    // Create icon
    function createIcon(className) {
        const icon = document.createElement("i");

        icon.className = className;
        icon.setAttribute("aria-hidden", "true");

        return icon;
    }

    // Parse options
    function parseOptions(options) {
        if (Array.isArray(options)) {
            return options;
        }

        if (typeof options === "string") {
            try {
                const parsed = JSON.parse(options);

                return Array.isArray(parsed) ? parsed : [];

            } catch {
                return [];
            }
        }

        return [];
    }

    // Create option
    function createOption(option, selectedAnswer, correctAnswer) {
        const div = document.createElement("div");

        div.className = "reviewOption";

        const optionText = String(option);

        if (norm(optionText) === norm(correctAnswer)) {

            div.classList.add("correctOption");

            div.append(
                createIcon("fa-solid fa-circle-check")
            );

        } else if (
            selectedAnswer &&
            norm(optionText) === norm(selectedAnswer)
        ) {

            div.classList.add("wrongOption");

            div.append(
                createIcon("fa-solid fa-circle-xmark")
            );
        }

        const span = document.createElement("span");

        span.textContent = optionText;

        div.append(span);

        return div;
    }

    // Create answer status
    function createStatus(isSkipped, isCorrect) {
        const status = document.createElement("span");

        status.className = "answerStatus";

        if (isSkipped) {

            status.classList.add("skippedStatus");

            status.append(
                createIcon("fa-solid fa-forward"),
                " Skipped"
            );

        } else if (isCorrect) {

            status.classList.add("correctStatus");

            status.append(
                createIcon("fa-solid fa-circle-check"),
                " Correct"
            );

        } else {

            status.classList.add("wrongStatus");

            status.append(
                createIcon("fa-solid fa-circle-xmark"),
                " Wrong"
            );
        }

        return status;
    }

    // Display all answers
    function displayAnswers(answers) {
        answersContainer.innerHTML = "";

        setText(
            "questionCount",
            `${answers.length} Questions`
        );

        answers.forEach((answer, index) => {

            const selectedAnswer = String(
                answer.selected_answer ?? ""
            );

            const correctAnswer = String(
                answer.correct_answer ?? ""
            );

            const isSkipped = !selectedAnswer.trim();

            const isCorrect =
                !isSkipped &&
                norm(selectedAnswer) === norm(correctAnswer);

            // Question card
            const card = document.createElement("article");

            card.className = "questionCard";

            card.classList.add(
                isSkipped
                    ? "isSkipped"
                    : isCorrect
                        ? "isCorrect"
                        : "isWrong"
            );

            // Heading
            const heading = document.createElement("div");

            heading.className = "questionCardHeading";

            const number = document.createElement("h3");

            number.textContent = `Question ${index + 1}`;

            heading.append(
                number,
                createStatus(isSkipped, isCorrect)
            );

            // Question text
            const questionText = document.createElement("p");

            questionText.className = "questionText";

            questionText.textContent =
                answer.question_text ?? "";

            // Options
            const optionsContainer = document.createElement("div");

            optionsContainer.className = "reviewOptions";

            parseOptions(answer.options).forEach(option => {

                optionsContainer.append(
                    createOption(
                        option,
                        selectedAnswer,
                        correctAnswer
                    )
                );

            });

            // Explanation
            const explanationBox = document.createElement("div");

            explanationBox.className = "explanationBox";

            const explanationHeading = document.createElement("h4");

            explanationHeading.append(
                createIcon("fa-solid fa-lightbulb"),
                document.createTextNode(" Explanation")
            );

            const explanationText = document.createElement("p");

            explanationText.textContent =
                answer.explanation ||
                "No explanation available for this question.";

            explanationBox.append(
                explanationHeading,
                explanationText
            );

            // Add everything to card
            card.append(
                heading,
                questionText,
                optionsContainer,
                explanationBox
            );

            answersContainer.append(card);

        });
    }

    // Display result summary
    function displayResult(result) {

        setText("correctValue", result.correct ?? 0);

        setText("wrongValue", result.wrong ?? 0);

        setText("skippedValue", result.skipped ?? 0);

        setText(
            "timeValue",
            formatTime(result.time_seconds)
        );

        displayAnswers(result.answers || []);

        resultContent.hidden = false;
    }

    // Load latest result
    async function loadLatestResult() {

        try {

            const token = localStorage.getItem(TOKEN_KEY);

            if (!API) {
                throw new Error(
                    "API configuration not found."
                );
            }

            if (!token) {
                window.location.href = "login.html";
                return;
            }

            const response = await fetch(
                `${API}/results/latest`,
                {
                    method: "GET",

                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            if (response.status === 401) {

                localStorage.removeItem(TOKEN_KEY);

                window.location.href = "login.html";

                return;
            }

            if (response.status === 404) {

                noResultMessage.hidden = false;

                return;
            }

            const data = await response.json();

            if (!response.ok || !data.success) {

                throw new Error(
                    data.message || "Unable to load quiz result."
                );
            }

            displayResult(data.result);

        } catch (error) {

            console.error("My Result Error:", error);

            errorMessage.textContent =
                error.message || "Something went wrong.";

            errorMessage.hidden = false;

        } finally {

            loadingMessage.hidden = true;
        }
    }

    loadLatestResult();

})();
