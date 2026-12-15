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
        {
          className: "screen-time-card",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "screen-time-title",
          "aria-describedby": "screen-time-message"
        },

        el(
          "header",
          { className: "screen-time-header" },
          el(
            "div",
            { className: "screen-time-brand" },
            el("img", { className: "screen-time-brand-mark", src: "assets/images/logos/VideoVortex_logo_192x192.png"}),
            el("span", { className: "screen-time-brand-name", text: "VIDEOVORTEX" })
          ),
          el(
            "span",
            { className: "screen-time-state" },
            el("span", { className: "screen-time-status-dot" }),
            el("span", { text: "Обмеження активне" })
          )
        ),

        el(
          "div",
          { className: "screen-time-content" },
          el(
            "div",
            { className: "screen-time-icon" },
            el("span", {
              id: "screen-time-symbol",
              className: "material-symbols",
              text: "hourglass_top"
            })
          ),

          el("h2", {
            id: "screen-time-title"
          }),

          el("p", {
            id: "screen-time-message"
          })
        ),

        el(
          "div",
          { className: "screen-time-actions" },

          el(
            "button",
            {
              type: "button",
              className: "screen-time-action",
              onClick: openScreenTimeSettings,
              dataset: {
                screenTimeAction: "screenTime"
              }
            },

            el("span", { className: "screen-time-action-icon" }, icon("timer")),

            el(
              "span",
              { className: "screen-time-action-copy" },
              el("strong", { text: "Екранний час" }),
              el("small", { text: "Ліміт і час сну" })
            ),

            icon("chevron_right")
          ),
          )
        )
      )
  }
  
  function closeOverlay() {
    const overlay = document.getElementById("screen-time-block-overlay");
    if (overlay) overlay.style.display = "none";
    document.body.style.overflow = "";
  }

  function openScreenTimeSettings() {
    closeOverlay();
    global.switchSpaView?.("settings");
    global.VVBus?.emit("settings:select-tab", "screenTime");
  }
  global.VVScreenTimeOverlay = {
    create: createScreenTimeOverlay
  };

})(window);