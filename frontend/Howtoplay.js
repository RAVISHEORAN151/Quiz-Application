(() => {
    "use strict";

    document.querySelectorAll("[data-toggle-instructions]")
        .forEach(button => {
            button.addEventListener("click", () => {
                const targetId = button.dataset.toggleInstructions;
                const target = document.getElementById(targetId);

                if (!target) return;

                target.hidden = !target.hidden;

                button.setAttribute(
                    "aria-expanded",
                    String(!target.hidden)
                );
            });
        });
})();