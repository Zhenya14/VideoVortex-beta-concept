
(function (global) {
  "use strict";

  /* ==========================================
     🎉 VideoVortex — SEASONAL SYSTEM
     NEW ARCHITECTURE
     ========================================== */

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
      "--accent-soft": "rgba(251,146,60,.22)",
      "--accent-border": "rgba(251,146,60,.48)"
    },

    stnicholas: {
      "--accent-primary": "#dc2626",
      "--accent-hover": "#b91c1c",
      "--accent-soft": "rgba(220,38,38,.18)",
      "--accent-border": "rgba(220,38,38,.45)"
    },

    newyear: {
      "--accent-primary": "#7dd3fc",
      "--accent-hover": "#38bdf8",
      "--accent-soft": "rgba(125,211,252,.22)",
      "--accent-border": "rgba(125,211,252,.48)"
    },

    valentine: {
      "--accent-primary": "#fb7185",
      "--accent-hover": "#f43f5e",
      "--accent-soft": "rgba(251,113,133,.22)",
      "--accent-border": "rgba(251,113,133,.48)"
    },

    independence: {
      "--accent-primary": "#60a5fa",
      "--accent-hover": "#3b82f6",
      "--accent-soft": "rgba(96,165,250,.26)",
      "--accent-border": "rgba(255,221,0,.55)"
    },

    vyshyvanka: {
      "--accent-primary": "#f87171",
      "--accent-hover": "#ef4444",
      "--accent-soft": "rgba(248,113,113,.26)",
      "--accent-border": "rgba(248,113,113,.5)"
    },

    easter: {
      "--accent-primary": "#c4b5fd",
      "--accent-hover": "#a78bfa",
      "--accent-soft": "rgba(196,181,253,.22)",
      "--accent-border": "rgba(196,181,253,.48)"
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

  const LEGACY_CLASSES = [
    "halloween",
    "st-nicholas",
    "newyear",
    "valentine",
    "independence",
    "vyshyvanka",
    "easter"
  ];

  const BUTTON_COLORS = {
    halloween: ["#ff7518", "#000000"],
    stnicholas: ["#dceeff", "#173b65"],
    newyear: ["#b0e6ff", "#00124f"],
    valentine: ["#fb7185", "#ffffff"],
    independence: ["#0057b7", "#ffdd00"],
    vyshyvanka: ["#8b0000", "#ffffff"],
    easter: ["#c4b5fd", "#30245c"]
  };

  /* ==========================================
     🔳 ICON ROLE MAPPING
     ========================================== */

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
      home: "🏚️",
      popular: "🎃",
      photos: "👻",
      bell: "🦇",
      settings: "🕸️",
      search: "🔦",
      user: "🧙",
      userAdd: "🧟",
      add: "🪄",
      addPhoto: "🖼️",
      upload: "🕷️",
      play: "🎬",
      video: "📼",
      music: "🎃",
      send: "🦇",
      mail: "💀",
      chat: "🕸️",
      edit: "🖊️",
      delete: "🪦",
      bookmark: "🪦",
      heart: "🖤",
      check: "✅",
      close: "💀"
    },

    stnicholas: {
      home: "🏠",
      popular: "⭐",
      photos: "🎁",
      bell: "🔔",
      settings: "🎅",
      search: "🔍",
      user: "🎅",
      userAdd: "🤝",
      add: "🎁",
      addPhoto: "🖼️",
      upload: "🎁",
      play: "🎬",
      video: "📺",
      music: "🎶",
      send: "💌",
      mail: "✉️",
      chat: "💬",
      edit: "✏️",
      delete: "🧹",
      bookmark: "⭐",
      heart: "❤️",
      check: "✅",
      close: "❄️"
    },

    newyear: {
      home: "🎄",
      popular: "🎆",
      photos: "🎁",
      bell: "🔔",
      settings: "🎅",
      search: "🔍",
      user: "🎅",
      userAdd: "⛄",
      add: "⛄",
      addPhoto: "🖼️",
      upload: "🎁",
      play: "🎬",
      video: "📺",
      music: "🎵",
      send: "💌",
      mail: "💌",
      chat: "💬",
      edit: "✏️",
      delete: "🧨",
      bookmark: "🎁",
      heart: "❤️",
      check: "✅",
      close: "❄️"
    },

    valentine: {
      home: "💝",
      popular: "❤️‍🔥",
      photos: "💌",
      bell: "💘",
      settings: "🎀",
      search: "💕",
      user: "💖",
      userAdd: "💞",
      add: "💗",
      addPhoto: "🖼️",
      upload: "💌",
      play: "🎬",
      video: "📺",
      music: "🎶",
      send: "💌",
      mail: "💌",
      chat: "💬",
      edit: "✏️",
      delete: "💔",
      bookmark: "💝",
      heart: "❤️",
      check: "✅",
      close: "💔"
    },

    independence: {
      home: "🇺🇦",
      popular: "🌻",
      photos: "🏳️",
      bell: "🎺",
      settings: "🛠️",
      search: "🔍",
      user: "🪖",
      userAdd: "🤝",
      add: "➕",
      addPhoto: "🖼️",
      upload: "📤",
      play: "🎬",
      video: "📺",
      music: "🎶",
      send: "📨",
      mail: "✉️",
      chat: "💬",
      edit: "✏️",
      delete: "🗑️",
      bookmark: "🔖",
      heart: "💙",
      check: "✅",
      close: "✖️"
    },

    vyshyvanka: {
      home: "🌾",
      popular: "🌺",
      photos: "🧵",
      bell: "🎶",
      settings: "🧶",
      search: "🪡",
      user: "👩‍🌾",
      userAdd: "🤝",
      add: "➕",
      addPhoto: "🖼️",
      upload: "🧵",
      play: "🎬",
      video: "📺",
      music: "🎶",
      send: "📨",
      mail: "✉️",
      chat: "💬",
      edit: "✏️",
      delete: "🗑️",
      bookmark: "🔖",
      heart: "❤️",
      check: "✅",
      close: "✖️"
    },

    easter: {
      home: "🐣",
      popular: "🌷",
      photos: "🧺",
      bell: "🐰",
      settings: "🎨",
      search: "🔍",
      user: "🐥",
      userAdd: "🐇",
      add: "🥚",
      addPhoto: "🖼️",
      upload: "🧺",
      play: "🎬",
      video: "📺",
      music: "🎶",
      send: "💌",
      mail: "💌",
      chat: "💬",
      edit: "✏️",
      delete: "🗑️",
      bookmark: "🔖",
      heart: "💛",
      check: "✅",
      close: "✖️"
    }
  };

  /* ==========================================
     ⚙️ MODULE STATE
     ========================================== */

  let snowTimer = null;
  let activeTheme = null;
  let originalAccents = null;
  let eggTimer = null;
  let iconObserver = null;

  let logoClickTimer = null;
  let logoClickCount = 0;
  let logoClickHandler = null;
  let boundLogo = null;

  let stNicholasToastTimer = null;
  let stNicholasPopupTimer = null;

  const globalTimeouts = new Set();

  const reducedMotion = () =>
    Boolean(
      global.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
      )?.matches
    );

  function later(callback, delay) {
    const timer = global.setTimeout(() => {
      globalTimeouts.delete(timer);
      callback();
    }, delay);

    globalTimeouts.add(timer);
    return timer;
  }

  function clearLater(timer) {
    if (!timer) return;

    global.clearTimeout(timer);
    globalTimeouts.delete(timer);
  }

  /* ==========================================
     📅 HOLIDAY SYSTEM
     ========================================== */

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

  /* ==========================================
     🖼️ LOGO MANAGEMENT
     ========================================== */

  function getLogo() {
    return (
      document.getElementById("site-logo") ||
      document.getElementById("logo") ||
      document.querySelector(".nav-brand img") ||
      document.querySelector(".screen-time-brand-mark img")
    );
  }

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

  function restoreLogo() {
    const logo = getLogo();

    if (!logo) return;

    logo.classList.remove("vv-seasonal-logo");

    if (logo.dataset.seasonalOriginalSrc !== undefined) {
      logo.setAttribute(
        "src",
        logo.dataset.seasonalOriginalSrc
      );

      delete logo.dataset.seasonalOriginalSrc;
    }
  }

  /* ==========================================
     🎨 ACCENT VARIABLES
     ========================================== */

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
    const colors = SEASON_ACCENTS[theme];

    if (!colors) {
      restoreAccents();
      return;
    }

    saveAccents();

    const root = document.documentElement;

    ACCENT_VARS.forEach((name) => {
      root.style.removeProperty(name);
    });

    Object.entries(colors).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
  }

  /* ==========================================
     🎨 BUTTON COLORS
     ========================================== */

  function styleButtons(theme) {
  const colors = BUTTON_COLORS[theme];

  if (!colors) return;

  const [background, color] = colors;

  document.querySelectorAll("button, .btn").forEach((button) => {
    if (button.dataset.seasonalColorsSaved !== "true") {
      button.dataset.seasonalOriginalBg = button.style.background;
      button.dataset.seasonalOriginalColor = button.style.color;

      button.dataset.seasonalColorsSaved = "true";
    }

    button.style.setProperty(
      "--glass-bg-strong",
      `linear-gradient(135deg, ${background}cc, ${background}99)`
    );

    button.style.color = color;
  });
}

  function resetButtonColors() {
    document.querySelectorAll("button, .btn").forEach((button) => {
      if (button.dataset.seasonalColorsSaved !== "true") {
        return;
      }

      button.style.backgroundColor =
        button.dataset.seasonalOriginalBg || "";

      button.style.color =
        button.dataset.seasonalOriginalColor || "";

      delete button.dataset.seasonalOriginalBg;
      delete button.dataset.seasonalOriginalColor;
      delete button.dataset.seasonalColorsSaved;
    });
  }

  /* ==========================================
     ❄️ SNOW
     ========================================== */

  function spawnSnowflake() {
    if (!document.body || !activeTheme) return;

    const flake = document.createElement("span");

    flake.className =
      "vv-seasonal-decoration vv-seasonal-snowflake";

    flake.setAttribute("aria-hidden", "true");

    flake.textContent = ["❄", "❅", "❆"][
      Math.floor(Math.random() * 3)
    ];

    flake.style.position = "fixed";
    flake.style.left = Math.random() * 100 + "vw";
    flake.style.top = "-25px";
    flake.style.zIndex = "9998";
    flake.style.pointerEvents = "none";

    flake.style.fontSize =
      10 + Math.random() * 18 + "px";

    flake.style.opacity =
      (0.2 + Math.random() * 0.8).toFixed(2);

    flake.style.animation =
      "vv-seasonal-fall " +
      (5 + Math.random() * 4) +
      "s linear forwards";

    document.body.appendChild(flake);

    later(() => flake.remove(), 10000);
  }

  function startSnow() {
    if (snowTimer || reducedMotion()) return;

    snowTimer = global.setInterval(
      spawnSnowflake,
      450
    );
  }

  function stopSnow() {
    if (snowTimer) {
      global.clearInterval(snowTimer);
      snowTimer = null;
    }

    document
      .querySelectorAll(".vv-seasonal-snowflake")
      .forEach((node) => node.remove());
  }

  /* ==========================================
     ✨ DECORATIONS
     ========================================== */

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

  function addFog() {
    const fog = document.createElement("div");

    fog.className =
      "vv-seasonal-decoration vv-seasonal-fog";

    fog.setAttribute("aria-hidden", "true");

    document.body.appendChild(fog);
  }

  /* ==========================================
     🎄 GARLAND
     ========================================== */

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

    const oldGarland = document.getElementById("girland");

    if (oldGarland) {
      oldGarland.classList.remove("lightrope");
      oldGarland.style.display = "none";
    }
  }

  function activateOldGarland() {
    const garland = document.getElementById("girland");

    if (!garland) return;

    garland.style.display = "block";
    garland.classList.add("lightrope");
  }

  /* ==========================================
     🎅 ST. NICHOLAS TRAIL BUTTON
     ========================================== */

  function createStNicholasTrailButton() {
    if (document.getElementById("vv-st-nicholas-trail")) {
      return;
    }

    const button = document.createElement("button");

    button.id = "vv-st-nicholas-trail";
    button.type = "button";
    button.className = "vv-st-nicholas-trail";

    button.textContent = "🎅";
    button.title = "Слід Святого Миколая";

    button.setAttribute(
      "aria-label",
      "Слід Святого Миколая"
    );

    button.addEventListener("click", showStNicholasToast);

    document.body.appendChild(button);
  }

  function removeStNicholasTrailButton() {
    document
      .getElementById("vv-st-nicholas-trail")
      ?.remove();
  }

  function showStNicholasToast() {
  if (activeTheme !== "stnicholas") return;

  if (typeof global.VV?.showToast === "function") {
    global.VV.showToast(
      "🎅 Миколай уже побував тут! 🎁",
      "success"
    );
  } else {
    console.warn(
      "VideoVortex: VV.showToast недоступний"
    );
  }
}

  /* ==========================================
     🎁 MODAL CREATION
     ========================================== */

  function createModal(
    id,
    titleText,
    messageText,
    buttonText,
    onClose
  ) {
    document.getElementById(id)?.remove();

    const modal = document.createElement("div");

    modal.id = id;
    modal.className = "vv-modal-backdrop hidden";

    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", titleText);

    const card = document.createElement("div");

    card.className = "vv-modal-card";
    card.style.textAlign = "center";

    const title = document.createElement("h3");

    title.className = "section-title";
    title.textContent = titleText;

    const message = document.createElement("p");

    message.style.color = "var(--text-secondary)";
    message.style.fontSize = "14px";
    message.textContent = messageText;

    const closeButton = document.createElement("button");

    closeButton.type = "button";
    closeButton.className = "btn btn-primary";
    closeButton.style.width = "100%";
    closeButton.textContent = buttonText;

    card.append(title, message, closeButton);
    modal.appendChild(card);
    document.body.appendChild(modal);

    closeButton.addEventListener("click", onClose);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        onClose();
      }
    });

    card.addEventListener("click", (event) => {
      event.stopPropagation();
    });

    return modal;
  }

  /* ==========================================
     🎄 NEW YEAR EASTER EGG
     ========================================== */

  function closeNewYearEgg() {
    document
      .getElementById("vv-newyear-egg")
      ?.classList.add("hidden");

    if (eggTimer) {
      clearLater(eggTimer);
      eggTimer = null;
    }
  }

  
function launchNewYearEgg() {
  if (activeTheme !== "newyear") return;

  const modal = createModal(
    "vv-newyear-egg",
    "🎆 З Новим 2027 роком!",
    "Нехай 2027 рік принесе мир, щастя, натхнення, нові можливості та здійснення мрій! Бажаємо яскравих моментів, приємних відкриттів і незабутніх вражень. Дякуємо, що ви з VideoVortex! ❤️",
    "✨ Дякую!",
    closeNewYearEgg
  );

  modal.classList.remove("hidden");

  if (!reducedMotion()) {
    for (let i = 0; i < 24; i++) {
      spawnSnowflake();
    }
  }

  if (eggTimer) {
    clearLater(eggTimer);
  }

  eggTimer = later(closeNewYearEgg, 20000);
}

  /* ==========================================
     🎁 ST. NICHOLAS GIFT EASTER EGG
     ========================================== */

  function closeStNicholasEgg() {
    const popup = document.getElementById(
      "vv-st-nicholas-gift-popup"
    );

    if (popup) {
      popup.classList.remove("vv-visible");

      popup.style.display = "none";

      const gift = popup.querySelector(
        "#vv-st-nicholas-gift"
      );

      const message = popup.querySelector(
        "#vv-st-nicholas-message"
      );

      const hint = popup.querySelector(
        ".vv-st-nicholas-hint"
      );

      if (gift) {
        gift.textContent = "🎁";
        gift.classList.remove("opened");
      }

      if (message) {
        message.hidden = true;
      }

      if (hint) {
        hint.hidden = false;
      }

      popup.classList.remove("vv-gift-opened");
    }

    clearLater(stNicholasPopupTimer);
    stNicholasPopupTimer = null;

    if (eggTimer) {
      clearLater(eggTimer);
      eggTimer = null;
    }
  }

  
function launchStNicholasEgg() {
  if (activeTheme !== "stnicholas") return;

  const { el } = global.VV;

  injectSeasonalStyles();

  let popup = document.getElementById(
    "vv-st-nicholas-gift-popup"
  );

  if (!popup) {
    const closeButton = el("button", {
      type: "button",
      className: "vv-st-nicholas-close",
      text: "×",
      "aria-label": "Закрити"
    });

    const gift = el("div", {
      className: "vv-st-nicholas-gift",
      id: "vv-st-nicholas-gift",
      text: "🎁",
      role: "button",
      tabindex: "0",
      "aria-label": "Відкрити подарунок"
    });

    const title = el("h2", {
      id: "vv-st-nicholas-title",
      text: "Таємничий подарунок"
    });

    const hint = el("p", {
      className: "vv-st-nicholas-hint",
      text: "Натисни на подарунок, щоб відкрити сюрприз!"
    });

    const stars = el("div", {
      className: "vv-st-nicholas-stars",
      text: "✨ ❄️ ✨"
    });

    const messageTitle = el("h3", {
      text: "З Днем Святого Миколая!"
    });

    const messageText = el("p", {
      text: "Нехай у твоєму житті буде більше добрих моментів, приємних відкриттів та здійснених мрій!"
    });

    const signature = el("strong", {
      text: "З турботою, VideoVortex ❤️"
    });

    const message = el("div", {
      className: "vv-st-nicholas-message",
      id: "vv-st-nicholas-message",
      hidden: true
    },
      stars,
      messageTitle,
      messageText,
      signature
    );

    const card = el("div", {
      className: "vv-st-nicholas-card",
      role: "document"
    },
      closeButton,
      gift,
      title,
      hint,
      message
    );

    popup = el("div", {
      id: "vv-st-nicholas-gift-popup",
      className: "vv-st-nicholas-overlay"
    }, card);

    function openGift() {
      if (gift.classList.contains("opened")) return;

      gift.classList.add("opened");
      gift.textContent = "🎉";

      hint.hidden = true;
      message.hidden = false;

      popup.classList.add("vv-gift-opened");
    }

    gift.addEventListener("click", openGift);

    gift.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openGift();
      }
    });

    closeButton.addEventListener(
      "click",
      closeStNicholasEgg
    );

    popup.addEventListener("click", (event) => {
      if (event.target === popup) {
        closeStNicholasEgg();
      }
    });

    document.body.appendChild(popup);
  }

  // Скидаємо подарунок при повторному відкритті
  const gift = popup.querySelector("#vv-st-nicholas-gift");
  const hint = popup.querySelector(".vv-st-nicholas-hint");
  const message = popup.querySelector("#vv-st-nicholas-message");

  gift.classList.remove("opened");
  gift.textContent = "🎁";

  hint.hidden = false;
  message.hidden = true;

  popup.classList.remove("vv-gift-opened");
  popup.style.display = "flex";

  global.requestAnimationFrame(() => {
    popup.classList.add("vv-visible");
  });

  if (stNicholasPopupTimer) {
    clearLater(stNicholasPopupTimer);
  }

  stNicholasPopupTimer = later(() => {
    closeStNicholasEgg();
  }, 20000);

  // Святкові декоративні ефекти
  if (!reducedMotion()) {
    const effects = ["⭐", "❄️", "🎁", "✨"];

    for (let i = 0; i < 18; i++) {
      const item = document.createElement("span");

      item.className = "vv-seasonal-decoration";
      item.textContent =
        effects[Math.floor(Math.random() * effects.length)];

      item.style.position = "fixed";
      item.style.left = Math.random() * 100 + "vw";
      item.style.top = Math.random() * 80 + "vh";
      item.style.zIndex = "9999";
      item.style.pointerEvents = "none";
      item.style.fontSize = "22px";

      document.body.appendChild(item);

      later(() => item.remove(), 2500);
    }
  }
}


  /* ==========================================
     🖱️ LOGO EASTER EGGS
     ========================================== */

  function resetLogoClicks() {
    logoClickCount = 0;

    if (logoClickTimer) {
      global.clearTimeout(logoClickTimer);
      logoClickTimer = null;
    }
  }

  function unbindLogoEgg() {
    resetLogoClicks();

    if (boundLogo && logoClickHandler) {
      boundLogo.removeEventListener(
        "click",
        logoClickHandler
      );
    }

    if (boundLogo) {
      boundLogo.style.cursor = "";
    }

    boundLogo = null;
    logoClickHandler = null;
  }

  function bindLogoEgg() {
    const logo = getLogo();

    if (!logo) return;

    if (boundLogo === logo && logoClickHandler) {
      return;
    }

    unbindLogoEgg();

    boundLogo = logo;
    logo.style.cursor = "pointer";

    logoClickHandler = function (event) {
      if (
        activeTheme !== "newyear" &&
        activeTheme !== "stnicholas"
      ) {
        return;
      }

      logoClickCount++;

      if (logoClickTimer) {
        global.clearTimeout(logoClickTimer);
      }

      const requiredClicks =
        activeTheme === "stnicholas" ? 5 : 3;

      if (logoClickCount >= requiredClicks) {
        const theme = activeTheme;

        resetLogoClicks();

        event.preventDefault();

        if (theme === "stnicholas") {
          launchStNicholasEgg();
        } else {
          launchNewYearEgg();
        }

        return;
      }

      logoClickTimer = global.setTimeout(
        resetLogoClicks,
        1200
      );
    };

    logo.addEventListener("click", logoClickHandler);
  }

  /* ==========================================
     🔳 FESTIVE ICONS
     ========================================== */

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

    if (node.dataset.seasonalIcon === "true") return;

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

  /* ==========================================
     👁️ ICON OBSERVER
     ========================================== */

  function startIconObserver() {
    if (iconObserver || !global.MutationObserver) return;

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

  /* ==========================================
     ⌨️ KEYBOARD SUPPORT
     ========================================== */

  function handleKeydown(event) {
    if (event.key !== "Escape") return;

    closeNewYearEgg();
    closeStNicholasEgg();
  }

  /* ==========================================
     🎨 INJECTED STYLES
     ========================================== */

  function injectSeasonalStyles() {
    if (document.getElementById("vv-seasonal-egg-styles")) {
      return;
    }

    const style = document.createElement("style");

    style.id = "vv-seasonal-egg-styles";

    style.textContent = `
      @keyframes vv-seasonal-fall {
        to {
          transform: translateY(110vh) rotate(360deg);
          opacity: 0;
        }
      }

      .vv-st-nicholas-trail {
        position: fixed;
        right: 18px;
        bottom: 90px;
        z-index: 10000;
        width: 52px;
        height: 52px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(255,255,255,.45);
        border-radius: 50%;
        background: linear-gradient(145deg,#fff,#dceeff);
        color: #173b65;
        font-size: 27px;
        box-shadow: 0 5px 20px rgba(20,65,120,.25);
        cursor: pointer;
        transition: transform .2s ease, box-shadow .2s ease;
      }

      .vv-st-nicholas-trail:hover {
        transform: translateY(-3px) scale(1.06);
        box-shadow: 0 8px 25px rgba(20,65,120,.35);
      }

      .vv-st-nicholas-toast {
        position: fixed;
        left: 50%;
        bottom: 155px;
        transform: translate(-50%,20px);
        z-index: 10002;
        width: max-content;
        max-width: calc(100vw - 40px);
        padding: 14px 20px;
        border: 1px solid rgba(255,255,255,.35);
        border-radius: 16px;
        background: rgba(20,49,80,.94);
        color: white;
        font-size: 15px;
        font-weight: 600;
        text-align: center;
        opacity: 0;
        pointer-events: none;
        box-shadow: 0 8px 30px rgba(0,0,0,.2);
        transition: opacity .25s ease, transform .25s ease;
      }

      .vv-st-nicholas-toast.vv-toast-visible {
        opacity: 1;
        transform: translate(-50%,0);
      }

      .vv-st-nicholas-overlay {
        position: fixed;
        inset: 0;
        z-index: 10001;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(5,20,40,.72);
        opacity: 0;
        transition: opacity .25s ease;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }

      .vv-st-nicholas-overlay.vv-visible {
        opacity: 1;
      }

      .vv-st-nicholas-card {
        position: relative;
        width: 100%;
        max-width: 390px;
        padding: 35px 25px;
        border: 1px solid rgba(255,255,255,.6);
        border-radius: 26px;
        background: linear-gradient(145deg,#fff,#eaf4ff);
        color: #173b65;
        text-align: center;
        box-shadow: 0 20px 70px rgba(0,0,0,.3);
        transform: scale(.88) translateY(20px);
        transition: transform .3s ease;
      }

      .vv-st-nicholas-overlay.vv-visible
      .vv-st-nicholas-card {
        transform: scale(1) translateY(0);
      }

      .vv-st-nicholas-close {
        position: absolute;
        top: 12px;
        right: 14px;
        width: 34px;
        height: 34px;
        border: none;
        border-radius: 50%;
        background: rgba(23,59,101,.08);
        color: #173b65;
        font-size: 25px;
        line-height: 1;
        cursor: pointer;
      }

      .vv-st-nicholas-gift {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 125px;
        height: 125px;
        margin: 5px auto 20px;
        border-radius: 30px;
        background: linear-gradient(145deg,#fff4d2,#ffe4a3);
        font-size: 76px;
        cursor: pointer;
        animation: vv-gift-bounce 1.8s ease-in-out infinite;
        user-select: none;
      }

      .vv-st-nicholas-gift.opened {
        animation: vv-gift-open .4s ease forwards;
      }

      .vv-st-nicholas-card h2 {
        margin: 8px 0 12px;
        font-size: 23px;
      }

      .vv-st-nicholas-card h3 {
        margin: 12px 0;
        font-size: 21px;
      }

      .vv-st-nicholas-card p {
        line-height: 1.6;
        font-size: 15px;
      }

      .vv-st-nicholas-hint {
        opacity: .8;
      }

      .vv-st-nicholas-message {
        animation: vv-message-appear .5s ease;
      }

      .vv-st-nicholas-message[hidden] {
        display: none;
      }

      .vv-st-nicholas-stars {
        font-size: 24px;
        margin: 10px 0;
      }

      @keyframes vv-gift-bounce {
        0%,100% { transform: translateY(0) rotate(0); }
        50% { transform: translateY(-9px) rotate(3deg); }
      }

      @keyframes vv-gift-open {
        0% { transform: scale(1); }
        50% { transform: scale(1.25) rotate(10deg); }
        100% { transform: scale(1); }
      }

      @keyframes vv-message-appear {
        from { opacity: 0; transform: translateY(12px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @media (max-width:480px) {
        .vv-st-nicholas-trail {
          width: 46px;
          height: 46px;
          right: 14px;
          bottom: 85px;
          font-size: 24px;
        }

        .vv-st-nicholas-card {
          padding: 30px 20px;
        }
      }

      @media (prefers-reduced-motion:reduce) {
        .vv-st-nicholas-gift {
          animation: none;
        }

        .vv-st-nicholas-overlay,
        .vv-st-nicholas-card,
        .vv-st-nicholas-toast {
          transition: none;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* ==========================================
     🧹 CLEANUP
     ========================================== */

  function clearSeasonalEffects() {
    if (snowTimer) {
      global.clearInterval(snowTimer);
      snowTimer = null;
    }

    resetLogoClicks();
    unbindLogoEgg();

    if (eggTimer) {
      clearLater(eggTimer);
      eggTimer = null;
    }

    clearLater(stNicholasPopupTimer);
    stNicholasPopupTimer = null;

    clearLater(stNicholasToastTimer);
    stNicholasToastTimer = null;

    globalTimeouts.forEach((timer) => {
      global.clearTimeout(timer);
    });

    globalTimeouts.clear();

    closeNewYearEgg();
    closeStNicholasEgg();

    stopIconObserver();
    restoreIcons();

    document
      .querySelectorAll(".vv-seasonal-decoration")
      .forEach((node) => node.remove());

    document
      .getElementById("vv-newyear-egg")
      ?.remove();

    document
      .getElementById("vv-st-nicholas-egg")
      ?.remove();

    document
      .getElementById("vv-st-nicholas-gift-popup")
      ?.remove();

    document
      .getElementById("vv-st-nicholas-toast")
      ?.remove();

    removeStNicholasTrailButton();
    removeGarland();

    restoreLogo();
    restoreAccents();
    resetButtonColors();

    document.body.classList.remove(...SEASON_CLASSES);
    document.body.classList.remove(...LEGACY_CLASSES);
  }

  /* ==========================================
     🎨 APPLY SEASONAL THEME
     ========================================== */

  function applySeasonalTheme(theme) {
    clearSeasonalEffects();

    activeTheme = theme || null;

    if (!theme) return;

    if (!Object.prototype.hasOwnProperty.call(
      SEASON_ACCENTS,
      theme
    )) {
      activeTheme = null;
      return;
    }

    document.body.classList.add(
      "vv-season-" + theme
    );

    // Сумісність зі старими CSS-класами.
    const legacyClass = {
      halloween: "halloween",
      stnicholas: "st-nicholas",
      newyear: "newyear",
      valentine: "valentine",
      independence: "independence",
      vyshyvanka: "vyshyvanka",
      easter: "easter"
    }[theme];

    if (legacyClass) {
      document.body.classList.add(legacyClass);
    }

    applyAccents(theme);
    applyLogo(theme);
    styleButtons(theme);

    injectSeasonalStyles();
    applyFestiveIcons();
    startIconObserver();

    if (theme === "halloween") {
      addFog();
      addDecoration("vv-season-bats", "🦇", 7);
    }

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

      createStNicholasTrailButton();
      bindLogoEgg();
    }

    if (theme === "newyear") {
      startSnow();
      addGarland();
      activateOldGarland();
      bindLogoEgg();
    }

    if (theme === "valentine") {
      addDecoration("vv-season-hearts", "♥", 9);
    }

    if (theme === "independence") {
      addDecoration("vv-season-flags", "🇺🇦", 5);
    }

    if (theme === "vyshyvanka") {
      addDecoration("vv-season-flowers", "🌺", 7);
    }

    if (theme === "easter") {
      addDecoration("vv-season-eggs", "🐣", 7);
    }

    console.log(
      "VideoVortex: святкову тему застосовано:",
      theme
    );
  }

  /* ==========================================
     🚀 INITIALIZATION
     ========================================== */

  function initSeasonalTheme() {
    applySeasonalTheme(
      holidayForDate(new Date())
    );

    document.removeEventListener(
      "keydown",
      handleKeydown
    );

    document.addEventListener(
      "keydown",
      handleKeydown
    );
  }

  /* ==========================================
     🌐 PUBLIC API
     ========================================== */

  global.VVSeasonal = {
    init: initSeasonalTheme,

    apply: applySeasonalTheme,

    current: () => activeTheme,

    clear: () => {
      clearSeasonalEffects();
      activeTheme = null;
    },

    holidayForDate,

    // Додаткові методи для ручного керування.
    startSnow,
    stopSnow,

    launchNewYearEgg,
    launchStNicholasEgg,

    closeNewYearEgg,
    closeStNicholasEgg
  };

  /* ==========================================
     📅 AUTO START
     ========================================== */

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
