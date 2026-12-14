(function (global) {
  "use strict";

  const { el, icon } = global.VV;

  function createScreenTimeOverlay() {
    return el(
      "div",
      {
        id: "screen-time-block-overlay",
        className: "screen-time-overlay"
      },

      el(
        "div",
        { className: "screen-time-card" },

        el(
          "div",
          { className: "screen-time-icon" },
          el("span", {
            id: "screen-time-symbol"
          })
        ),

        el("span", {
          className: "screen-time-label",
          text: "VIDEOVORTEX"
        }),

        el("h2", {
          id: "screen-time-title"
        }),

        el("p", {
          id: "screen-time-message"
        }),

        el(
          "div",
          { className: "screen-time-actions" },

          el(
            "button",
            {
              type: "button",
              className: "screen-time-action",
              dataset: {
                screenTimeAction: "screenTime"
              }
            },

            icon("timer"),

            el(
              "span",
              {},
              el("strong", { text: "Екранний час" }),
              el("small", { text: "Ліміт і час сну" })
            ),

            icon("chevron_right")
          ),

          el(
            "button",
            {
              type: "button",
              className: "screen-time-action",
              dataset: {
                screenTimeAction: "settings"
              }
            },

            icon("settings"),

            el(
              "span",
              {},
              el("strong", { text: "Налаштування" }),
              el("small", { text: "Параметри VideoVortex" })
            ),

            icon("chevron_right")
          )
        ),

        el(
          "div",
          { className: "screen-time-footer" },
          el("span", {
            className: "screen-time-status-dot"
          }),
          el("span", {
            text: "Доступ тимчасово обмежено"
          })
        )
      )
    );
  }

  global.VVScreenTimeOverlay = {
    create: createScreenTimeOverlay
  };

})(window);