(function (global) {
  'use strict';

  const { el, icon, applyAvatarElement } = global.VV;

  function createUserCard(uid, profile, handlers = {}) {
    const name = String(profile?.name || profile?.username || "Користувач");
    const rawHandle = String(profile?.supername || profile?.username || "").replace(/^@+/, "");
    const handle = rawHandle ? `@${rawHandle}` : "";

    const avatarEl = el("div", { className: "user-search-avatar" });
    applyAvatarElement(avatarEl, {
      avatarUrl: profile?.avatar || profile?.avatarUrl || "",
      avatarId: profile?.avatarId || "",
      name,
      color: profile?.color
    });

    return el(
      "button",
      {
        type: "button",
        className: "user-search-card",
        onClick: () => {
          if (typeof handlers.onOpen === "function") {
            handlers.onOpen(uid);
          }
        }
      },
      avatarEl,
      el(
        "span",
        { className: "user-search-card-info" },
        el("span", { className: "user-search-card-name", text: name }),
        handle ? el("span", { className: "user-search-card-handle", text: handle }) : null
      ),
      icon("arrow_forward", 18)
    );
  }

  global.VVComponents = global.VVComponents || {};
  global.VVComponents.createUserCard = createUserCard;
})(window);