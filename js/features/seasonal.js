
(function (global) {
  "use strict";

  const LOGO_BASE = "https://zhenya14.github.io/VideoVortex/";

  const SEASONAL_LOGOS = {
    newyear: LOGO_BASE + "VideoVortex_new_year%27s_logo.jpg",
    vyshyvanka: LOGO_BASE + "VideoVortex_logo_embriodery.jpg",
    independence: LOGO_BASE + "VideoVortex_logo_indepedence.jpg"
  };

  const ACCENT_VARS = [
    "--accent-primary",
    "--accent-hover",
    "--accent-soft",
    "--accent-border"
  ];

  const SEASON_ACCENTS = {
    halloween: {
      "--accent-primary": "#fb923c",
      "--accent-hover": "#f97316",
      "--accent-soft": "rgba(251, 146, 60, 0.22)",
      "--accent-border": "rgba(251, 146, 60, 0.48)"
    },

    stnicholas: {
      "--accent-primary": "#dc2626",
      "--accent-hover": "#b91c1c",
      "--accent-soft": "rgba(220, 38, 38, 0.18)",
      "--accent-border": "rgba(220, 38, 38, 0.45)"
    },

    newyear: {
      "--accent-primary": "#7dd3fc",
      "--accent-hover": "#38bdf8",
      "--accent-soft": "rgba(125, 211, 252, 0.22)",
      "--accent-border": "rgba(125, 211, 252, 0.48)"
    },

    valentine: {
      "--accent-primary": "#fb7185",
      "--accent-hover": "#f43f5e",
      "--accent-soft": "rgba(251, 113, 133, 0.22)",
      "--accent-border": "rgba(251, 113, 133, 0.48)"
    },

    independence: {
      "--accent-primary": "#60a5fa",
      "--accent-hover": "#3b82f6",
      "--accent-soft": "rgba(96, 165, 250, 0.26)",
      "--accent-border": "rgba(255, 221, 0, 0.55)"
    },

    vyshyvanka: {
      "--accent-primary": "#f87171",
      "--accent-hover": "#ef4444",
      "--accent-soft": "rgba(248, 113, 113, 0.26)",
      "--accent-border": "rgba(248, 113, 113, 0.5)"
    },

    easter: {
      "--accent-primary": "#c4b5fd",
      "--accent-hover": "#a78bfa",
      "--accent-soft": "rgba(196, 181, 253, 0.22)",
      "--accent-border": "rgba(196, 181, 253, 0.48)"
    }
  };

  const SEASON_CLASSES = [
    "vv-season-halloween",
    "vv-season-stnicholas",
    "vv-season-newyear",
    "vv-season-valentine",
    "vv-season-independence",
    "vv-season-vyshyvanka",
    "vv-season-easter"
  ];

  const ICON_ROLES = {
    home: "home",
    local_fire_department: "popular",
    photo_library: "photos",
    amp_stories: "photos",
    notifications: "bell",
    notifications_active: "bell",
    settings: "settings",
    tune: "settings",
    developer_mode: "settings",
    search: "search",
    person_search: "search",
    login: "user",
    logout: "user",
    account_circle: "user",
    person: "user",
    manage_accounts: "user",
    smart_toy: "user",
    person_add: "userAdd",
    add: "add",
    add_circle: "add",
    add_photo_alternate: "addPhoto",
    cloud_upload: "upload",
    upload_file: "upload",
    publish: "upload",
    play_arrow: "play",
    smart_display: "play",
    video_library: "video",
    video_call: "video",
    picture_in_picture_alt: "video",
    music_note: "music",
    record_voice_over: "music",
    send: "send",
    share: "send",
    mail: "mail",
    forum: "chat",
    edit: "edit",
    delete: "delete",
    delete_forever: "delete",
    delete_sweep: "delete",
    bookmark: "bookmark",
    favorite: "heart",
    check: "check",
    check_circle: "check",
    verified: "check",
    domain_verification: "check",
    close: "close"
  };

  const FESTIVE_GLYPHS = {
    halloween: {
      home: "🏚️", popular: "🎃", photos: "👻", bell: "🦇",
      settings: "🕸️", search: "🔦", user: "🧙", userAdd: "🧟",
      add: "🪄", addPhoto: "🖼️", upload: "🕷️", play: "🎬",
      video: "📼", music: "🎃", send: "🦇", mail: "💀",
      chat: "🕸️", edit: "🖊️", delete: "🪦", bookmark: "🪦",
      heart: "🖤", check: "✅", close: "💀"
    },

    stnicholas: {
      home: "🏠", popular: "⭐", photos: "🎁", bell: "🔔",
      settings: "🎅", search: "🔍", user: "🎅", userAdd: "🤝",
      add: "🎁", addPhoto: "🖼️", upload: "🎁", play: "🎬",
      video: "📺", music: "🎶", send: "💌", mail: "✉️",
      chat: "💬", edit: "✏️", delete: "🧹", bookmark: "⭐",
      heart: "❤️", check: "✅", close: "❄️"
    },

    newyear: {
      home: "🎄", popular: "🎆", photos: "🎁", bell: "🔔",
      settings: "🎅", search: "🔍", user: "🎅", userAdd: "⛄",
      add: "⛄", addPhoto: "🖼️", upload: "🎁", play: "🎬",
      video: "📺", music: "🎵", send: "💌", mail: "💌",
      chat: "💬", edit: "✏️", delete: "🧨", bookmark: "🎁",
      heart: "❤️", check: "✅", close: "❄️"
    },

    valentine: {
      home: "💝", popular: "❤️‍🔥", photos: "💌", bell: "💘",
      settings: "🎀", search: "💕", user: "💖", userAdd: "💞",
      add: "💗", addPhoto: "🖼️", upload: "💌", play: "🎬",
      video: "📺", music: "🎶", send: "💌", mail: "💌",
      chat: "💬", edit: "✏️", delete: "💔", bookmark: "💝",
      heart: "❤️", check: "✅", close: "💔"
    },

    independence: {
      home: "🇺🇦", popular: "🌻", photos: "🏳️", bell: "🎺",
      settings: "🛠️", search: "🔍", user: "🪖", userAdd: "🤝",
      add: "➕", addPhoto: "🖼️", upload: "📤", play: "🎬",
      video: "📺", music: "🎶", send: "📨", mail: "✉️",
      chat: "💬", edit: "✏️", delete: "🗑️", bookmark: "🔖",
      heart: "💙", check: "✅", close: "✖️"
    },

    vyshyvanka: {
      home: "🌾", popular: "🌺", photos: "🧵", bell: "🎶",
      settings: "🧶", search: "🪡", user: "👩‍🌾", userAdd: "🤝",
      add: "➕", addPhoto: "🖼️", upload: "🧵", play: "🎬",
      video: "📺", music: "🎶", send: "📨", mail: "✉️",
      chat: "💬", edit: "✏️", delete: "🗑️", bookmark: "🔖",
      heart: "❤️", check: "✅", close: "✖️"
    },

    easter: {
      home: "🐣", popular: "🌷", photos: "🧺", bell: "🐰",
      settings: "🎨", search: "🔍", user: "🐥", userAdd: "🐇",
      add: "🥚", addPhoto: "🖼️", upload: "🧺", play: "🎬",
      video: "📺", music: "🎶", send: "💌", mail: "💌",
      chat: "💬", edit: "✏️", delete: "🗑️", bookmark: "🔖",
      heart: "💛", check: "✅", close: "✖️"
    }
  };

  let snowTimer = null;
  let activeTheme = null;
  let originalAccents = null;
  let eggTimer = null;
  let iconObserver = null;

  const reducedMotion = () =>
    Boolean(
      global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    );

  // Визначення свята за датою
  function holidayForDate(date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();

    if (month === 10 && (day === 30 || day === 31)) {
      return "halloween";
    }

    if (month === 12 && day >= 6 && day <= 10) {
  return "stnicholas";
}

    if (
      (month === 12 && day >= 15) ||
      (month === 1 && day <= 25)
    ) {
      return "newyear";
    }

    if (month === 2 && (day === 13 || day === 14)) {
      return "valentine";
    }

    if (month === 8 && (day === 23 || day === 24)) {
      return "independence";
    }

    if (month === 5 && (day === 20 || day === 21)) {
      return "vyshyvanka";
    }

    if (month === 4 && day >= 10 && day <= 25) {
      return "easter";
    }

    return null;
  }

  function getLogo() {
    return (
      document.getElementById("site-logo") ||
      document.querySelector(".nav-brand img")
    );
  }

  // Збереження початкових CSS-змінних
  function saveAccents() {
    if (originalAccents) return;

    const root = document.documentElement;
    originalAccents = {};

    ACCENT_VARS.forEach((name) => {
      originalAccents[name] = {
        value: root.style.getPropertyValue(name),
        priority: root.style.getPropertyPriority(name)
      };
    });
  }

  // Відновлення початкових кольорів
  function restoreAccents() {
    if (!originalAccents) return;

    const root = document.documentElement;

    ACCENT_VARS.forEach((name) => {
      const original = originalAccents[name];

      if (original && original.value) {
        root.style.setProperty(
          name,
          original.value,
          original.priority
        );
      } else {
        root.style.removeProperty(name);
      }
    });

    originalAccents = null;
  }

  function applyAccents(theme) {
    const root = document.documentElement;
    const colors = SEASON_ACCENTS[theme];

    if (!colors) {
      restoreAccents();
      return;
    }

    saveAccents();

    ACCENT_VARS.forEach((name) => {
      root.style.removeProperty(name);
    });

    Object.entries(colors).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
  }

  // Сезонний логотип
  function applyLogo(theme) {
    const logo = getLogo();
    if (!logo) return;

    if (logo.dataset.seasonalOriginalSrc === undefined) {
      logo.dataset.seasonalOriginalSrc =
        logo.getAttribute("src") || "";
    }

    const seasonalSrc = SEASONAL_LOGOS[theme];

    logo.setAttribute(
      "src",
      seasonalSrc || logo.dataset.seasonalOriginalSrc
    );

    logo.classList.toggle(
      "vv-seasonal-logo",
      Boolean(seasonalSrc)
    );
  }

  // Святкові декорації
  function addDecoration(className, glyph, count) {
    const layer = document.createElement("div");

    layer.className =
      "vv-seasonal-decoration " + className;

    layer.setAttribute("aria-hidden", "true");

    for (let i = 0; i < count; i++) {
      const item = document.createElement("span");

      item.textContent = glyph;
      item.style.left =
        (Math.random() * 100).toFixed(2) + "%";

      item.style.animationDelay =
        (Math.random() * 5).toFixed(2) + "s";

      item.style.fontSize =
        14 + Math.random() * 18 + "px";

      layer.appendChild(item);
    }

    document.body.appendChild(layer);
  }

  // Сніг
  function spawnSnowflake() {
    const flake = document.createElement("span");

    flake.className =
      "vv-seasonal-snowflake vv-seasonal-decoration";

    flake.setAttribute("aria-hidden", "true");

    flake.textContent = ["❄", "❅", "❆"][
      Math.floor(Math.random() * 3)
    ];

    flake.style.left = Math.random() * 100 + "vw";

    flake.style.fontSize =
      10 + Math.random() * 18 + "px";

    flake.style.animationDuration =
      5 + Math.random() * 4 + "s";

    document.body.appendChild(flake);

    global.setTimeout(() => flake.remove(), 9500);
  }

  function startSnow() {
    if (snowTimer || reducedMotion()) return;

    snowTimer = global.setInterval(spawnSnowflake, 450);
  }

  // Новорічна гірлянда
  function addGarland() {
    removeGarland();

    const garland = document.createElement("div");

    garland.id = "vv-garland";
    garland.className = "vv-seasonal-garland";
    garland.setAttribute("aria-hidden", "true");

    for (let i = 0; i < 16; i++) {
      const bulb = document.createElement("span");

      bulb.className = "vv-garland-bulb";

      bulb.style.left =
        ((i + 0.5) / 16 * 100).toFixed(2) + "%";

      bulb.style.animationDelay =
        (Math.random() * 1.6).toFixed(2) + "s";

      garland.appendChild(bulb);
    }

    document.body.appendChild(garland);
  }

  function removeGarland() {
    document.getElementById("vv-garland")?.remove();
  }

  // Геловінський туман
  function addFog() {
    const fog = document.createElement("div");

    fog.className =
      "vv-seasonal-fog vv-seasonal-decoration";

    fog.setAttribute("aria-hidden", "true");

    document.body.appendChild(fog);
  }

  // Новорічна пасхалка
  function createEggModal() {
    const modal = document.createElement("div");

    modal.id = "vv-newyear-egg";
    modal.className = "vv-modal-backdrop hidden";

    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    const card = document.createElement("div");

    card.className = "vv-modal-card";
    card.style.textAlign = "center";

    const title = document.createElement("h3");

    title.className = "section-title";
    title.textContent = "🎉 Пасхалка Нового Року!";

    const text = document.createElement("p");

    text.style.color = "var(--text-secondary)";
    text.style.fontSize = "14px";

    text.textContent =
      "Сніг йде! Гарних свят і веселого настрою від VideoVortex.";

    const closeBtn = document.createElement("button");

    closeBtn.type = "button";
    closeBtn.id = "vv-newyear-egg-close";
    closeBtn.className = "btn btn-primary";
    closeBtn.style.width = "100%";
    closeBtn.textContent = "✨ Дякую";

    card.append(title, text, closeBtn);
    modal.appendChild(card);
    document.body.appendChild(modal);

    closeBtn.addEventListener("click", closeEggModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeEggModal();
      }
    });

    return modal;
  }

  function closeEggModal() {
    document
      .getElementById("vv-newyear-egg")
      ?.classList.add("hidden");

    if (eggTimer) {
      global.clearTimeout(eggTimer);
      eggTimer = null;
    }
  }

  function launchNewYearEgg() {
    if (activeTheme !== "newyear") return;

    const modal =
      document.getElementById("vv-newyear-egg") ||
      createEggModal();

    modal.classList.remove("hidden");

    if (!reducedMotion()) {
      for (let i = 0; i < 24; i++) {
        spawnSnowflake();
      }
    }

    if (eggTimer) {
      global.clearTimeout(eggTimer);
    }

    eggTimer = global.setTimeout(closeEggModal, 20000);
  }

  function bindNewYearEgg() {
    const logo = getLogo();

    if (!logo || logo.dataset.eggBound === "true") {
      return;
    }

    logo.dataset.eggBound = "true";
    logo.style.cursor = "pointer";

    let clicks = 0;
    let timer = null;

    logo.addEventListener("click", () => {
      if (activeTheme !== "newyear") return;

      clicks += 1;

      if (timer) {
        global.clearTimeout(timer);
      }

      if (clicks >= 3) {
        clicks = 0;
        launchNewYearEgg();
      } else {
        timer = global.setTimeout(() => {
          clicks = 0;
        }, 1200);
      }
    });
  }

  // Заміна стандартних іконок
  function festiveIconFor(name, theme) {
    const role = ICON_ROLES[name];

    if (!role) return null;

    return FESTIVE_GLYPHS[theme]?.[role] || null;
  }

  function swapIconNode(node) {
    if (
      !activeTheme ||
      !node.classList?.contains("material-symbols")
    ) {
      return;
    }

    if (node.dataset.seasonalIcon === "true") {
      return;
    }

    const name = (node.textContent || "").trim();
    const glyph = festiveIconFor(name, activeTheme);

    if (!glyph) return;

    node.dataset.seasonalIconOriginal = name;
    node.dataset.seasonalIcon = "true";

    node.textContent = glyph;
    node.classList.add("vv-seasonal-icon");
  }

  function applyFestiveIcons(root) {
    if (!activeTheme) return;

    const scope = root || document;

    if (scope.matches?.("i.material-symbols")) {
      swapIconNode(scope);
    }

    scope
      .querySelectorAll?.("i.material-symbols")
      .forEach(swapIconNode);
  }

  function restoreIcons() {
    document
      .querySelectorAll("i[data-seasonal-icon='true']")
      .forEach((node) => {
        node.textContent =
          node.dataset.seasonalIconOriginal || "";

        delete node.dataset.seasonalIcon;
        delete node.dataset.seasonalIconOriginal;

        node.classList.remove("vv-seasonal-icon");
      });
  }

  // Автоматична обробка нових іконок
  function startIconObserver() {
    if (iconObserver || !global.MutationObserver) {
      return;
    }

    iconObserver = new global.MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            applyFestiveIcons(node);
          }
        });
      });
    });

    iconObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  function stopIconObserver() {
    if (!iconObserver) return;

    iconObserver.disconnect();
    iconObserver = null;
  }

  // Повне очищення сезонних ефектів
  function clearSeasonalEffects() {
    if (snowTimer) {
      global.clearInterval(snowTimer);
      snowTimer = null;
    }

    restoreIcons();
    stopIconObserver();
    closeEggModal();

    document
      .getElementById("vv-newyear-egg")
      ?.remove();

    document
      .querySelectorAll(".vv-seasonal-decoration")
      .forEach((node) => node.remove());

    removeGarland();

    const logo = getLogo();

    if (logo) {
      logo.classList.remove("vv-seasonal-logo");

      if (logo.dataset.seasonalOriginalSrc !== undefined) {
        logo.setAttribute(
          "src",
          logo.dataset.seasonalOriginalSrc
        );
      }

      logo.style.cursor = "";
    }

    document.body.classList.remove(...SEASON_CLASSES);

    restoreAccents();
  }

  // Застосування сезонної теми
  function applySeasonalTheme(theme) {
    clearSeasonalEffects();

    activeTheme = theme || null;

    if (!theme) return;

    if (!SEASON_CLASSES.includes("vv-season-" + theme)) {
      activeTheme = null;
      return;
    }

    document.body.classList.add("vv-season-" + theme);

    applyAccents(theme);
    applyLogo(theme);
    applyFestiveIcons();
    startIconObserver();

    // День Святого Миколая
    if (theme === "stnicholas") {
      startSnow();

      addDecoration(
        "vv-season-stnicholas-gifts",
        "🎁",
        7
      );

      addDecoration(
        "vv-season-stnicholas-stars",
        "⭐",
        5
      );
    }

    // Новий рік
    if (theme === "newyear") {
      startSnow();
      addGarland();
      bindNewYearEgg();
    }

    // Геловін
    if (theme === "halloween") {
      addFog();

      addDecoration(
        "vv-season-bats",
        "🦇",
        7
      );
    }

    // День святого Валентина
    if (theme === "valentine") {
      addDecoration(
        "vv-season-hearts",
        "♥",
        9
      );
    }

    // День Незалежності України
    if (theme === "independence") {
      addDecoration(
        "vv-season-flags",
        "🇺🇦",
        5
      );
    }

    // День вишиванки
    if (theme === "vyshyvanka") {
      addDecoration(
        "vv-season-flowers",
        "🌺",
        7
      );
    }

    // Великдень
    if (theme === "easter") {
      addDecoration(
        "vv-season-eggs",
        "🐣",
        7
      );
    }
  }

  // Автоматичний запуск
  function initSeasonalTheme() {
    const theme = holidayForDate(new Date());

    applySeasonalTheme(theme);
  }

  // Публічний API
  global.VVSeasonal = {
    init: initSeasonalTheme,

    apply: applySeasonalTheme,

    current: () => activeTheme,

    clear: () => {
      clearSeasonalEffects();
      activeTheme = null;
    },

    holidayForDate
  };

  // Ініціалізація після завантаження DOM
  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initSeasonalTheme,
      { once: true }
    );
  } else {
    initSeasonalTheme();
  }

})(window);
