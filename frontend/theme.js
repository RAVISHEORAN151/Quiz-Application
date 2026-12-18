(() => {
    "use strict";

    const KEY = "qm_theme";
    const root = document.documentElement;

    function get() {
        return localStorage.getItem(KEY) || "system";
    }

    function apply(theme) {
        const dark =
            theme === "dark" ||
            (theme === "system" &&
                window.matchMedia("(prefers-color-scheme: dark)").matches);

        root.setAttribute("data-theme", dark ? "dark" : "light");
        root.classList.toggle("dark", dark);
    }

    function set(theme) {
        localStorage.setItem(KEY, theme);
        apply(theme);
    }

    function clear() {
        localStorage.removeItem(KEY);
        apply("system");
    }

    apply(get());

    window.matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", () => {
            if (get() === "system") {
                apply("system");
            }
        });

    window.QMTheme = {
        get,
        set,
        clear,
        current: () =>
            root.getAttribute("data-theme") || "light"
    };
})();