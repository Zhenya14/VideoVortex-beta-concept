(function (global) {
  'use strict';

  const { el, clear, icon, applyAvatarElement, DEFAULT_THUMBNAIL } = global.VV;

  let activeBlockedRef = null;
  let activeBlockedHandler = null;

  function formatBirthdateForDisplay(value) {
    const s = String(value || "").trim();
    const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
    return s;
  }

  function applySettingsAvatarPreview(overrideColor, forceClearPhoto = false) {
    const headerAvatarEl = document.getElementById("settings-header-avatar");
    if (!headerAvatarEl) return;
    const currentUser = global.VVState?.currentUser;
    const currentUserData = global.VVState?.currentUserData || {};
    const nameInput = document.getElementById("settings-name")?.value.trim();
    const displayName =
      nameInput || currentUserData.name || currentUser?.email?.split("@")[0] || "Користувач";
    const selectedColor =
      overrideColor ||
      document.getElementById("settings-color-picker")?.dataset.selected ||
      currentUserData.color;
    const clearPhoto =
      forceClearPhoto ||
      document.getElementById("settings-color-picker")?.dataset.clearAvatar === "true";

    applyAvatarElement(headerAvatarEl, {
      avatarUrl: clearPhoto ? "" : currentUserData.avatar,
      avatarId: clearPhoto ? "" : currentUserData.avatarId,
      name: displayName,
      color: selectedColor
    });
  }

  function initSettingsPickers() {
    const colorGrid = document.getElementById("settings-color-picker");
    if (colorGrid) {
      clear(colorGrid);
      const customWrap = el("label", {
        className: "color-swatch-custom",
        title: global.t?.("custom-color-label") || "Обрати свій колір"
      });
      const customInput = el("input", {
        type: "color",
        id: "settings-custom-color",
        value: "#3b82f6",
        "aria-label": global.t?.("custom-color-label") || "Обрати свій колір"
      });

      const selectColor = (hex, activeSwatchEl, isCustom = false) => {
        colorGrid
          .querySelectorAll(".color-swatch, .color-swatch-custom")
          .forEach((node) => node.classList.remove("selected"));
        if (activeSwatchEl) activeSwatchEl.classList.add("selected");
        if (isCustom && customWrap) {
          customWrap.style.backgroundColor = hex;
        }
        colorGrid.dataset.selected = hex;
        colorGrid.dataset.colorDirty = "true";
        applySettingsAvatarPreview(hex);
      };

      global.VV.SOLID_COLORS.forEach((hex) => {
        const swatch = el("button", {
          type: "button",
          className: "color-swatch",
          style: { backgroundColor: hex },
          dataset: { color: hex },
          "aria-label": hex,
          onClick: () => selectColor(hex, swatch, false)
        });
        colorGrid.appendChild(swatch);
      });

      customInput.addEventListener("input", () => {
        selectColor(customInput.value, customWrap, true);
      });
      customWrap.appendChild(icon("colorize", 16));
      customWrap.appendChild(customInput);
      colorGrid.appendChild(customWrap);
    }

    const clearAvatarBtn = document.getElementById("settings-clear-avatar-btn");
    clearAvatarBtn?.addEventListener("click", () => {
      const cg = document.getElementById("settings-color-picker");
      if (cg) cg.dataset.clearAvatar = "true";
      const fileInput = document.getElementById("settings-avatar-file");
      if (fileInput) {
        fileInput.value = "";
        fileInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
      clearAvatarBtn.classList.add("hidden");
      applySettingsAvatarPreview(undefined, true);
    });

    document.getElementById("settings-avatar-file")?.addEventListener("change", (e) => {
      if (e.target?.files?.length) {
        const cg = document.getElementById("settings-color-picker");
        if (cg) delete cg.dataset.clearAvatar;
      }
    });

    document.getElementById("settings-wallpaper-file")?.addEventListener("change", (e) => {
      const file = e.target?.files?.[0];
      if (!file) {
        updateWallpaperPreview(global.VVState?.currentUserData?.wallpaperId || global.VVState?.currentUserData?.wallpaper || "");
        return;
      }
      const url = URL.createObjectURL(file);
      updateWallpaperPreview(url);
    });
  }

  function renderBlockedUsers(uid) {
    const listEl = document.getElementById("blocked-users-list");
    if (!listEl || !global.db || !uid) return;

    if (activeBlockedRef && activeBlockedHandler) {
      try {
        activeBlockedRef.off("value", activeBlockedHandler);
      } catch (e) {}
    }

    activeBlockedRef = global.db.ref(`users/${uid}/blockedUsers`);
    activeBlockedHandler = (snap) => {
      clear(listEl);
      const items = [];
      snap.forEach((child) => {
        const val = child.val();
        if (val && val.blocked) {
          items.push({ uid: child.key, ...val });
        }
      });

      if (!items.length) {
        listEl.appendChild(
          global.VVComponents.createEmptyNotice(
            global.t?.("no-blocked-users") || "Заблокованих користувачів немає.",
            "no-blocked-users"
          )
        );
        return;
      }

      items.forEach((entry) => {
        listEl.appendChild(
          el(
            "div",
            { className: "blocked-user-row" },
            el("span", { text: entry.userName || entry.uid }),
            el(
              "button",
              {
                type: "button",
                className: "btn",
                style: { padding: "6px 12px", fontSize: "12.5px" },
                onClick: async () => {
                  try {
                    await global.db.ref(`users/${uid}/blockedUsers/${entry.uid}`).remove();
                    global.VV.showToast(
                      global.t?.("user-unblocked") || "Користувача розблоковано",
                      "info"
                    );
                  } catch (err) {
                    global.VV.showToast(
                      global.t?.("user-unblock-error") || "Не вдалося розблокувати користувача",
                      "error"
                    );
                  }
                }
              },
              icon("lock_open", 15),
              el("span", {
                dataset: { i18n: "unblock-user" },
                text: global.t?.("unblock-user") || "Розблокувати"
              })
            )
          )
        );
      });
    };
    activeBlockedRef.on("value", activeBlockedHandler, () => {});
  }

  function updateWallpaperPreview(raw) {
    const wrap = document.getElementById("settings-wallpaper-preview-wrap");
    const preview = document.getElementById("settings-wallpaper-preview");
    if (!wrap || !preview) return;
    const value = String(raw || "").trim();
    if (!value) {
      wrap.classList.add("hidden");
      preview.style.backgroundImage = "";
      preview.style.backgroundColor = "";
      return;
    }
    wrap.classList.remove("hidden");
    preview.style.backgroundImage = "";
    if (typeof global.VV?.applyWallpaperElement === "function") {
      global.VV.applyWallpaperElement(preview, value);
    } else if (/^(https?:|data:|blob:)/i.test(value)) {
      preview.style.backgroundImage = `url("${value}")`;
    }
  }

  function updateWallpaperPreviewAvatar() {
    const el = document.getElementById("settings-wallpaper-preview-avatar");
    if (!el) return;
    const currentUserData = global.VVState?.currentUserData || {};
    const displayName = document.getElementById("settings-name")?.value?.trim() || currentUserData.name || "Користувач";
    const colorGrid = document.getElementById("settings-color-picker");
    const selectedColor = colorGrid?.dataset.selected || currentUserData.color;
    const clearPhoto = colorGrid?.dataset.clearAvatar === "true";
    const avatarOpts = {
      avatarUrl: clearPhoto ? "" : currentUserData.avatar,
      avatarId: clearPhoto ? "" : currentUserData.avatarId,
      name: displayName,
      color: selectedColor
    };
    if (typeof global.VV?.applyAvatarElement === "function") {
      global.VV.applyAvatarElement(el, avatarOpts);
    }
  }

  function populateUserForms() {
    const currentUser = global.VVState?.currentUser;
    const currentUserData = global.VVState?.currentUserData;
    if (!currentUser || !currentUserData) return;

    const nameEl = document.getElementById("user-display-name");
    const emailEl = document.getElementById("user-display-email");
    const avatarEl = document.getElementById("user-display-avatar");
    const navAvatarEl = document.getElementById("nav-user-avatar");
    const navMobileAvatarEl = document.getElementById("mobile-user-avatar-image");
    const popNameEl = document.getElementById("popover-user-name");
    const popHandleEl = document.getElementById("popover-user-handle");
    const popAvatarEl = document.getElementById("popover-user-avatar");
    const headerNameEl = document.getElementById("settings-header-name");
    const headerHandleEl = document.getElementById("settings-header-handle");
    const headerAvatarEl = document.getElementById("settings-header-avatar");

    const displayName =
      currentUserData.name || currentUser.email?.split("@")[0] || "Користувач";
    const handleText = currentUserData.supername
      ? `@${String(currentUserData.supername).replace(/^@+/, "")}`
      : currentUser.email || "";

    if (nameEl) nameEl.textContent = displayName;
    if (emailEl) emailEl.textContent = currentUser.email || "";
    if (popNameEl) popNameEl.textContent = displayName;
    if (popHandleEl) popHandleEl.textContent = handleText;
    if (headerNameEl) headerNameEl.textContent = displayName;
    if (headerHandleEl) headerHandleEl.textContent = handleText;

    const avatarOpts = {
      avatarUrl: currentUserData.avatar,
      avatarId: currentUserData.avatarId,
      name: displayName,
      color: currentUserData.color
    };
    applyAvatarElement(avatarEl, avatarOpts);
    applyAvatarElement(navMobileAvatarEl, avatarOpts);
    applyAvatarElement(navAvatarEl, avatarOpts);
    applyAvatarElement(popAvatarEl, avatarOpts);
    applyAvatarElement(headerAvatarEl, avatarOpts);

    const hasPhotoAvatar = Boolean(currentUserData.avatar || currentUserData.avatarId);
    const clearAvatarBtn = document.getElementById("settings-clear-avatar-btn");
    if (clearAvatarBtn) {
      clearAvatarBtn.classList.toggle("hidden", !hasPhotoAvatar);
    }

    const inputName = document.getElementById("settings-name");
    const inputSuper = document.getElementById("settings-supername");
    const inputBirth = document.getElementById("settings-birthdate");
    const inputPrivate = document.getElementById("settings-private-profile");
    const inputAnonymous = document.getElementById("settings-anonymous-profile");
    const inputSecondName = document.getElementById("settings-second-channel");

    if (inputName) inputName.value = currentUserData.name || "";
    if (inputSuper) inputSuper.value = currentUserData.supername || "";
    if (inputBirth) {
      inputBirth.value = formatBirthdateForDisplay(currentUserData.birthdate || "");
      const hasBirthdate = Boolean(currentUserData.birthdate);
      inputBirth.disabled = hasBirthdate;
      inputBirth.title = hasBirthdate ? "Дата народження не змінюється після реєстрації" : "Вкажіть дату народження один раз (00.00.0000)";
    }
    if (inputPrivate) inputPrivate.checked = Boolean(currentUserData.privateProfile);
    if (inputAnonymous) inputAnonymous.checked = Boolean(currentUserData.anonymous);
    if (inputSecondName) inputSecondName.value = currentUserData.channels?.second?.name || "";

    const colorGrid = document.getElementById("settings-color-picker");
    if (colorGrid) {
      const normalizedColor = global.VV.sanitizeSolidColor(currentUserData.color, displayName);
      colorGrid.dataset.selected = normalizedColor;
      delete colorGrid.dataset.colorDirty;
      delete colorGrid.dataset.clearAvatar;
      let matchedPreset = false;
      colorGrid.querySelectorAll(".color-swatch").forEach((sw) => {
        const isMatch = sw.dataset.color?.toLowerCase() === normalizedColor.toLowerCase();
        sw.classList.toggle("selected", isMatch);
        if (isMatch) matchedPreset = true;
      });
      const customWrap = colorGrid.querySelector(".color-swatch-custom");
      const customInput = document.getElementById("settings-custom-color");
      if (customWrap) {
        customWrap.classList.toggle("selected", !matchedPreset);
        customWrap.style.backgroundColor = !matchedPreset ? normalizedColor : "";
      }
      if (customInput && /^#[0-9a-f]{6}$/i.test(normalizedColor)) {
        customInput.value = normalizedColor;
      }
    }

    const channelSelect = document.getElementById("upload-channel-select");
    if (channelSelect) {
      clear(channelSelect);
      channelSelect.appendChild(
        el("option", { value: "main", text: `${global.t?.("main-channel") || "Основний канал"} (${displayName})` })
      );
      const secondName = currentUserData.channels?.second?.name;
      if (secondName) {
        channelSelect.appendChild(
          el("option", { value: "second", text: `${global.t?.("second-channel") || "Другий канал"} (${secondName})` })
        );
      }
      global.VVComponents?.syncDropdown?.(channelSelect);
    }

    updateWallpaperPreview(currentUserData.wallpaperId || currentUserData.wallpaper || currentUserData.wallpaperUrl || "");
    updateWallpaperPreviewAvatar();
    renderBlockedUsers(currentUser.uid);
  }

  function formatScreenTimeDuration(seconds) {
    const totalMinutes = Math.floor(Math.max(0, Number(seconds) || 0) / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const hourLabel = global.t?.("screen-time-hour-short") || "год";
    const minuteLabel = global.t?.("screen-time-minute-short") || "хв";

    if (hours && minutes) return `${hours} ${hourLabel} ${minutes} ${minuteLabel}`;
    if (hours) return `${hours} ${hourLabel}`;
    return `${minutes} ${minuteLabel}`;
  }

  async function refreshScreenTimeSummary(loadSettings = false) {
    const uid = global.VVState?.currentUser?.uid;
    const screenTime = global.VVScreenTime;
    const panel = document.querySelector('[data-settings-panel="screenTime"]');
    if (!uid || !global.db || !screenTime || !panel) return;

    try {
      const [usedSeconds, settings] = await Promise.all([
        screenTime.getUsage(uid),
        screenTime.getSettings(uid)
      ]);

      if (loadSettings) {
        const dailyLimitInput = panel.querySelector("#screen-time-daily-limit-input");
        const sleep = settings?.sleep;
        if (dailyLimitInput) {
          dailyLimitInput.value =
            settings?.dailyLimit == null ? "" : String(settings.dailyLimit);
        }
        const sleepEnabled = panel.querySelector("#screen-time-sleep-enabled");
        if (sleepEnabled) sleepEnabled.checked = Boolean(sleep?.enabled);
        const bedtime = panel.querySelector("#screen-time-bedtime");
        if (bedtime) bedtime.value = sleep?.bedtime || "22:00";
        const wakeTime = panel.querySelector("#screen-time-wake-time");
        if (wakeTime) wakeTime.value = sleep?.wakeTime || "07:00";
      }

      const limitHours = Number(settings?.dailyLimit);
      const limitSeconds =
        Number.isFinite(limitHours) && limitHours > 0 ? limitHours * 3600 : 0;
      const percent = limitSeconds
        ? Math.min(100, Math.round((usedSeconds / limitSeconds) * 100))
        : 0;
      const usedText = formatScreenTimeDuration(usedSeconds);
      const limitText = limitSeconds
        ? `${global.t?.("screen-time-limit-label") || "Максимальний час"}: ${formatScreenTimeDuration(limitSeconds)}`
        : global.t?.("screen-time-limit-not-set") || "Денний ліміт не встановлено";

      const usedTime = panel.querySelector(".used-time");
      if (usedTime) usedTime.textContent = usedText;

      const progress = panel.querySelector(".usage-progress");
      const progressFill = panel.querySelector(".usage-progress-fill");
      if (progress) {
        progress.setAttribute("aria-valuenow", String(percent));
        progress.setAttribute(
          "aria-valuetext",
          limitSeconds ? `${usedText} / ${formatScreenTimeDuration(limitSeconds)}` : usedText
        );
      }
      if (progressFill) progressFill.style.width = `${percent}%`;

      const usageCard = panel.querySelector(".screen-time-usage-card");
      if (usageCard) usageCard.classList.toggle("is-near-limit", percent >= 80);

      const limitSummary = panel.querySelector(".screen-time-limit-summary");
      if (limitSummary) limitSummary.textContent = limitText;

      const percentLabel = panel.querySelector(".screen-time-usage-percent");
      if (percentLabel) {
        percentLabel.hidden = !limitSeconds;
        percentLabel.textContent = limitSeconds ? `${percent}%` : "";
      }
    } catch (error) {
      console.error("Screen time summary error:", error);
    }
  }

  function initSettingsSidebarTabs() {
    const view = document.getElementById("settings-view");
    if (!view) return;

    const tabBtns = Array.from(view.querySelectorAll("[data-settings-tab]"));
    const panels = Array.from(view.querySelectorAll("[data-settings-panel]"));

    const activateTab = (tabId) => {
      const targetBtn = tabBtns.find((b) => b.dataset.settingsTab === tabId);
      const safeId = targetBtn && !targetBtn.closest(".hidden") ? tabId : "general";
      tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.settingsTab === safeId));
      panels.forEach((p) => p.classList.toggle("is-inactive", p.dataset.settingsPanel !== safeId));
      if (safeId === "screenTime") {
        void refreshScreenTimeSummary(true);
      }
    };

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activateTab(btn.dataset.settingsTab || "general");
      });
    });

    global.VVBus?.on("settings:auth-changed", (isAuthorized) => {
      if (!isAuthorized) {
        activateTab("general");
      }
    });

    global.VVBus?.on("settings:select-tab", (tabId) => {
      activateTab(tabId || "general");
    });

    activateTab("general");
  }

  function initLocalPreferences() {
    const autoplayCheck = document.getElementById("pref-autoplay-check");
    const reducedMotionCheck = document.getElementById("pref-reduced-motion");
    const liquidGlassCheck = document.getElementById("pref-liquid-glass-check");
    const navRange = document.getElementById("pref-nav-height-range");
    const navValueEl = document.getElementById("pref-nav-height-value");
    const navResetBtn = document.getElementById("pref-nav-height-reset");

    
const openRulesBtn = document.getElementById("open-rules-again-btn");
const openPrivacyBtn = document.getElementById("open-privacy-policy-btn");
const supportProjectBtn = document.getElementById("support-project-btn");

const openExternalPage = (url) => {
  global.open(url, "_blank", "noopener,noreferrer");
};

// Правила спільноти
openRulesBtn?.addEventListener("click", () => {
  openExternalPage(
    "https://app.notion.com/p/VideoVortex-283beb289348809183e8e8d185b3c469?source=copy_link"
  );
});

// Політика конфіденційності
openPrivacyBtn?.addEventListener("click", () => {
  openExternalPage(
    "https://app.notion.com/p/Privacy-Policy-VideoVortex-40cbeb28934880f5a922ef34e220f2a6?source=copy_link"
  );
});

// Підтримати проєкт
supportProjectBtn?.addEventListener("click", () => {
  openExternalPage(
    "https://www.privat24.ua/send/klpqa"
  );
});

    const DEFAULT_NAV_HEIGHT = 52;
    const clampNavHeight = (raw) => {
      const n = Number(raw);
      if (isNaN(n)) return DEFAULT_NAV_HEIGHT;
      return Math.min(68, Math.max(42, Math.round(n / 2) * 2));
    };

    let navGeoRaf = 0;
    const applyNavHeight = (rawVal, persist = true) => {
      const val = clampNavHeight(rawVal);
      document.documentElement.style.setProperty("--nav-height", `${val}px`);
      if (navRange) navRange.value = String(val);
      if (navValueEl) navValueEl.textContent = `${val} px`;
      if (navResetBtn) navResetBtn.disabled = val === DEFAULT_NAV_HEIGHT;
      if (persist) localStorage.setItem("vv_nav_height", String(val));
      if (navGeoRaf) global.cancelAnimationFrame(navGeoRaf);
      navGeoRaf = global.requestAnimationFrame(() => {
        navGeoRaf = 0;
        global.VVUI?.recomputeTopBarGeometry?.(true);
      });
    };

    const initialNavHeight = clampNavHeight(localStorage.getItem("vv_nav_height") || DEFAULT_NAV_HEIGHT);
    applyNavHeight(initialNavHeight, false);

    navRange?.addEventListener("input", () => {
      applyNavHeight(navRange.value, true);
    });

    navRange?.addEventListener("change", () => {
      applyNavHeight(navRange.value, true);
    });

    navResetBtn?.addEventListener("click", () => {
      applyNavHeight(DEFAULT_NAV_HEIGHT, true);
    });

    const autoplayVal = localStorage.getItem("vv_autoplay") !== "false";
    const liquidGlassVal = localStorage.getItem("vv_liquid-glass") !== "false";
    const storedReduced = localStorage.getItem("vv_reduced_motion");
    const systemReducedQuery = global.matchMedia?.("(prefers-reduced-motion: reduce)");
    const initialReduced =
      storedReduced !== null ? storedReduced === "true" : Boolean(systemReducedQuery?.matches);

    document.body.classList.toggle("reduced-motion", initialReduced);

    if (autoplayCheck) {
      autoplayCheck.checked = autoplayVal;
      autoplayCheck.addEventListener("change", () => {
        localStorage.setItem("vv_autoplay", String(autoplayCheck.checked));
        global.VVBus?.emit("prefs:updated");
      });
    }

    if (reducedMotionCheck) {
      reducedMotionCheck.checked = initialReduced;
      reducedMotionCheck.addEventListener("change", () => {
        localStorage.setItem("vv_reduced_motion", String(reducedMotionCheck.checked));
        document.body.classList.toggle("reduced-motion", reducedMotionCheck.checked);
        global.VVBus?.emit("prefs:updated");
      });
    }
    const supported = global.VV?.LiquidGlass?.supported === true;

if (liquidGlassCheck) {
  const row = liquidGlassCheck.closest(".switch-row");

  if (!supported) {
    row.style.display = "none";
    liquidGlassCheck.disabled = true;
    document.body.classList.add("no-liquid-glass");
    localStorage.setItem("vv_liquid-glass", "false");
  } else {
    liquidGlassCheck.checked = liquidGlassVal;

    document.body.classList.toggle(
      "no-liquid-glass",
      !liquidGlassVal
    );

    liquidGlassCheck.addEventListener("change", () => {
      const enabled = liquidGlassCheck.checked;

      localStorage.setItem(
        "vv_liquid-glass",
        String(enabled)
      );

      document.body.classList.toggle(
        "no-liquid-glass",
        !enabled
      );

      global.VVBus?.emit("prefs:updated");
    });
  }
}
    systemReducedQuery?.addEventListener?.("change", (e) => {
      if (localStorage.getItem("vv_reduced_motion") === null) {
        document.body.classList.toggle("reduced-motion", e.matches);
        if (reducedMotionCheck) reducedMotionCheck.checked = e.matches;
        global.VVBus?.emit("prefs:updated");
      }
    });

    global.VVBus?.on("prefs:updated", () => {
      if (autoplayCheck) autoplayCheck.checked = localStorage.getItem("vv_autoplay") !== "false";
      if (liquidGlassCheck) liquidGlassCheck.checked = localStorage.getItem("vv_liquid-glass") !== "false";
      if (reducedMotionCheck) reducedMotionCheck.checked = document.body.classList.contains("reduced-motion");
    });

    openRulesBtn?.addEventListener("click", () => {
      document.getElementById("rules-modal")?.classList.remove("hidden");
    });

    document.getElementById("settings-header-profile-btn")?.addEventListener("click", () => {
      const uid = global.VVState?.currentUser?.uid;
      if (uid) global.VVViews.openProfile(uid);
    });
  }

  function initSettingsView() {
    const settingsBirth = document.getElementById("settings-birthdate");
    settingsBirth?.addEventListener("input", (e) => {
      const el = e.target;
      const digits = (el.value || "").replace(/\D/g, "").slice(0, 8);
      let out = digits.slice(0, 2);
      if (digits.length > 2) out += "." + digits.slice(2, 4);
      if (digits.length > 4) out += "." + digits.slice(4, 8);
      el.value = out;
    });
    initSettingsPickers();
    initSettingsSidebarTabs();
    initLocalPreferences();

    const screenTimePanel = document.querySelector(
      '[data-settings-panel="screenTime"]'
    );
    if (screenTimePanel && !screenTimePanel.dataset.refreshBound) {
      screenTimePanel.dataset.refreshBound = "true";
      global.setInterval(() => {
        const settingsView = document.getElementById("settings-view");
        if (
          !settingsView?.classList.contains("hidden") &&
          !screenTimePanel.classList.contains("is-inactive")
        ) {
          void refreshScreenTimeSummary();
        }
      }, 30 * 1000);
    }

    global.VVBus?.on("i18n:updated", () => {
      if (global.VVState?.isAuthorized?.()) {
        populateUserForms();
      } else {
        const sName = document.getElementById("settings-header-name");
        const sHandle = document.getElementById("settings-header-handle");
        if (sName) sName.textContent = global.t?.("settings-title") || "Налаштування";
        if (sHandle) sHandle.textContent = global.t?.("settings-subtitle") || "Керуйте інтерфейсом, плеєром та параметрами каналу";
      }
    });

    async function writePathResilient(basePath, payload) {
      const entries = Object.entries(payload);
      if (!entries.length) return { ok: [], failed: [] };

      if (!basePath.startsWith("users/")) {
        try {
          await global.db.ref(basePath).update(payload);
          return { ok: entries.map(([k]) => k), failed: [] };
        } catch (err) {
          const ok = [];
          const failed = [];
          await Promise.all(
            entries.map(async ([k, val]) => {
              try {
                await global.db.ref(`${basePath}/${k}`).set(val);
                ok.push(k);
              } catch (subErr) {
                failed.push({ key: k, error: subErr });
              }
            })
          );
          return { ok, failed, error: err };
        }
      }

      const ok = [];
      const failed = [];
      await Promise.all(
        entries.map(async ([k, val]) => {
          try {
            await global.db.ref(`${basePath}/${k}`).set(val);
            ok.push(k);
          } catch (subErr) {
            failed.push({ key: k, error: subErr });
          }
        })
      );
      return { ok, failed, error: failed[0]?.error || null };
    }

    document.getElementById("settings-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentUser = global.VVState?.currentUser;
      const currentUserData = global.VVState?.currentUserData || {};
      if (!currentUser) {
        global.VV.showToast("Спочатку увійдіть в акаунт", "error");
        global.VVRouter.navigate("auth");
        return;
      }

      const name = document.getElementById("settings-name")?.value.trim() || "";
      const supername = document.getElementById("settings-supername")?.value.trim() || "";
      const birthdate = document.getElementById("settings-birthdate")?.value || "";
      const privateProfile = Boolean(
        document.getElementById("settings-private-profile")?.checked
      );
      const anonymousProfile = Boolean(
        document.getElementById("settings-anonymous-profile")?.checked
      );
      const secondChannelName =
        document.getElementById("settings-second-channel")?.value.trim() || "";
      const colorGrid = document.getElementById("settings-color-picker");
      const color =
        colorGrid?.dataset.selected ||
        global.VV.sanitizeSolidColor(currentUserData.color, name);
      const wantsClearAvatar = colorGrid?.dataset.clearAvatar === "true";

      try {
        const userUpdates = {};
        const publicUpdates = {};

        if (name !== (currentUserData.name || "")) {
          userUpdates.name = name;
          publicUpdates.name = name;
        }
        if (supername !== (currentUserData.supername || "")) {
          userUpdates.supername = supername;
          publicUpdates.supername = supername;
        }
        // Дата народження не змінюється після реєстрації (дозволяємо лише одноразове заповнення, якщо поле порожнє).
        const normalizedStoredBirth = formatBirthdateForDisplay(currentUserData.birthdate || "");
        if (!currentUserData.birthdate && birthdate) {
          userUpdates.birthdate = birthdate;
          currentUserData.birthdate = birthdate;
        } else if (birthdate !== normalizedStoredBirth && birthdate !== (currentUserData.birthdate || "")) {
          const inputBirth = document.getElementById("settings-birthdate");
          if (inputBirth) inputBirth.value = normalizedStoredBirth;
        }
        if (privateProfile !== Boolean(currentUserData.privateProfile)) {
          userUpdates.privateProfile = privateProfile;
          publicUpdates.privateProfile = privateProfile;
        }
        if (anonymousProfile !== Boolean(currentUserData.anonymous)) {
          userUpdates.anonymous = anonymousProfile;
          publicUpdates.anonymous = anonymousProfile;
        }
        if (colorGrid?.dataset.colorDirty === "true" || color !== currentUserData.color) {
          userUpdates.color = color;
          publicUpdates.color = color;
        }

        const avatarFile = document.getElementById("settings-avatar-file")?.files[0];
        if (avatarFile && global.storage) {
          const aRef = global.storage.ref(`avatars/${currentUser.uid}_${Date.now()}_${avatarFile.name}`);
          await aRef.put(avatarFile);
          const avatarUrl = await aRef.getDownloadURL();
          userUpdates.avatar = avatarUrl;
          publicUpdates.avatar = avatarUrl;
          if ("avatarId" in currentUserData) {
            userUpdates.avatarId = avatarUrl;
            publicUpdates.avatarId = avatarUrl;
          }
        } else if (wantsClearAvatar) {
          userUpdates.avatar = "";
          publicUpdates.avatar = "";
          if (currentUserData.avatarId) {
            userUpdates.avatarId = "";
            publicUpdates.avatarId = "";
          }
        }

        const wallFile = document.getElementById("settings-wallpaper-file")?.files[0];
        if (wallFile && global.storage) {
          const wRef = global.storage.ref(`wallpapers/${currentUser.uid}_${Date.now()}_${wallFile.name}`);
          await wRef.put(wallFile);
          const wallpaperUrl = await wRef.getDownloadURL();
          userUpdates.wallpaperId = wallpaperUrl;
          publicUpdates.wallpaperId = wallpaperUrl;
        }

        if (secondChannelName !== (currentUserData.channels?.second?.name || "")) {
          userUpdates["channels/second/name"] = secondChannelName;
        }

        const [userRes, pubRes] = await Promise.all([
          writePathResilient(`users/${currentUser.uid}`, userUpdates),
          writePathResilient(`publicUsers/${currentUser.uid}`, publicUpdates)
        ]);

        const totalAttempted = Object.keys(userUpdates).length + Object.keys(publicUpdates).length;
        const totalSucceeded = userRes.ok.length + pubRes.ok.length;

        if (totalAttempted > 0 && totalSucceeded === 0) {
          const firstErr = userRes.failed[0]?.error || pubRes.failed[0]?.error || userRes.error || pubRes.error;
          throw firstErr || new Error("permission_denied");
        }

        const mergedLocal = { ...currentUserData };
        userRes.ok.forEach((k) => {
          if (k === "channels/second/name") {
            mergedLocal.channels = {
              ...(mergedLocal.channels || {}),
              second: { ...(mergedLocal.channels?.second || {}), name: userUpdates[k] }
            };
          } else {
            mergedLocal[k] = userUpdates[k];
          }
        });
        pubRes.ok.forEach((k) => {
          mergedLocal[k] = publicUpdates[k];
        });
        global.VVState.currentUserData = mergedLocal;
        populateUserForms();
        global.VVBus?.emit("profiles:updated", { uid: currentUser.uid });

        const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
        const avatarChanged = hasOwn(userUpdates, "avatar") || hasOwn(publicUpdates, "avatar");
        const colorChanged = hasOwn(userUpdates, "color") || hasOwn(publicUpdates, "color");

        if (avatarChanged || colorChanged) {
          const syncResult = await global.VVAvatarSync?.syncUserContent(
            global.db,
            currentUser.uid,
            {
              ...(avatarChanged
                ? {
                    avatarUrl: global.VV.resolveAvatarUrl(
                      mergedLocal.avatarId || mergedLocal.avatar
                    )
                  }
                : {}),
              ...(colorChanged
                ? {
                    color: global.VV.sanitizeSolidColor(
                      mergedLocal.color,
                      mergedLocal.name || name
                    )
                  }
                : {})
            }
          );

          if (syncResult?.failed?.length) {
            console.warn(
              "Не вдалося оновити аватар у публікаціях:",
              syncResult.failed
            );
          }
        }

        if (userRes.failed.length > 0 && pubRes.ok.length === Object.keys(publicUpdates).length) {
          global.VVFeedback.notify({
            scope: "settings",
            type: "success",
            message: global.t?.("settings-saved") || "Налаштування профілю збережено"
          });
        } else if (userRes.failed.length > 0 || pubRes.failed.length > 0) {
          global.VVFeedback.notify({
            scope: "settings",
            type: "info",
            message:
              global.t?.("settings-permission-partial") ||
              "Деякі системні поля не змінено через права доступу; дозволені зміни збережено"
          });
        } else {
          global.VVFeedback.notify({
            scope: "settings",
            type: "success",
            message: global.t?.("settings-saved") || "Налаштування профілю збережено"
          });
        }
      } catch (err) {
        global.VVFeedback.notify({
          scope: "settings",
          type: "error",
          message: `${global.t?.("settings-save-error") || "Помилка збереження"}: ${err.message}`
        });
      }
    });

    
if (screenTimePanel && !screenTimePanel.dataset.bound) {
  screenTimePanel.dataset.bound = "true";

  const saveScreenTimeSettings = async () => {
    const uid = global.VVState?.currentUser?.uid;
    if (!uid) return;

    const settings = {
      dailyLimit: Number(
        screenTimePanel.querySelector("#screen-time-daily-limit-input")?.value || 0
      ) || null,

      sleep: {
        enabled: screenTimePanel.querySelector("#screen-time-sleep-enabled")?.checked ?? false,
        bedtime: screenTimePanel.querySelector("#screen-time-bedtime")?.value || "22:00",
        wakeTime: screenTimePanel.querySelector("#screen-time-wake-time")?.value || "07:00"
      }
    };

    try {
      await global.db.ref(`users/${uid}/screenTime`).set({
        dailyLimit: settings.dailyLimit,
        sleep: settings.sleep
      });

      global.VV.showToast("Налаштування екранного часу збережено", "success");
      await refreshScreenTimeSummary();
    } catch (error) {
      global.VV.showToast("Помилка збереження:" + error.message, "error");
    }
  };

 document.getElementById("export-my-videos-btn").addEventListener("click", async () => {
  const currentUser = global.auth.currentUser;
  if (!currentUser) return;

  try {
    const zip = new JSZip();
    const snapshot = await global.db.ref("videos").once("value");
    const videos = snapshot.val() || {};

    const metadata = [];
    const failedVideos = [];
    let exportedCount = 0;

    for (const [videoId, video] of Object.entries(videos)) {
      if (!video || video.authorUid !== currentUser.uid || !video.url) {
        continue;
      }

      try {
        const videoRef = global.storage.refFromURL(video.url);
        const downloadUrl = await videoRef.getDownloadURL();
        const response = await fetch(downloadUrl);
        if (!response.ok) {
          throw new Error(`Не вдалося завантажити відео ${videoId}: HTTP ${response.status}`);
        }
        const blob = await response.blob();

        const originalName = videoRef.name || `${videoId}.mp4`;

        const safeName = originalName
          .split("/")
          .pop()
          .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_");

        const fileName = `${videoId}_${safeName}`;

        zip.file(`videos/${fileName}`, blob);

        metadata.push({
          id: videoId,
          title: video.title || "",
          description: video.description || "",
          fileName: fileName,
          exportedAt: new Date().toISOString()
        });

        exportedCount++;

      } catch (error) {
        console.error(`Помилка відео ${videoId}:`, error);
        failedVideos.push(videoId);
      }
    }

    if (exportedCount === 0) {
      global.VV.showToast("Не вдалося експортувати жодного відео", "error");
      return;
    }

    zip.file("metadata.json", JSON.stringify(metadata, null, 2));

    zip.file("export-report.json", JSON.stringify({
      totalExported: exportedCount,
      totalFailed: failedVideos.length,
      failedVideos: failedVideos,
      exportedAt: new Date().toISOString()
    }, null, 2));

    const archive = await zip.generateAsync({
      type: "blob"
    });

    const url = URL.createObjectURL(archive);
    const link = document.createElement("a");

    link.href = url;
    link.download = "VideoVortex_All_Videos.zip";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10000);

    if (failedVideos.length > 0) {
      global.VV.showToast(`Експортовано ${exportedCount}. Помилок: ${failedVideos.length}`,
        "warning"
      );
    } else {
      global.VV.showToast(`Експортовано ${exportedCount} відео!`,
        "success"
      );
    }

  } catch (error) {
    console.error("Помилка експорту:", error);
    global.VV.showToast(
      "Не вдалося експортувати ваші відео.",
      "error"
    );
  }
});
  document.getElementById("export-comments-btn").addEventListener("click", async () => {
      const uid = global.VVState?.currentUser?.uid;
    if (!uid) return;
    const userSnapshot = await global.db.ref(`users/${uid}`)
  .once("value");
   const userData = userSnapshot.val();

const authorName = `${userData.name || "User"} ${userData.supername || ""}`;
try {
const snapshot = await global.db
.ref("comments")
.once("value");

const comments = snapshot.val() || {};  

let txt = "Історія коментарів VideoVortex\n\n";  
let number = 0;  

Object.entries(comments).forEach(([id, comment]) => {  
  if (comment.authorUid !== uid) return;  

  number++;  

  txt += `${number}. ${comment.comment || ""}\n`;  
  txt += `Дата: ${  
    comment.createdAt  
      ? new Date(comment.createdAt).toLocaleString("uk-UA")  
      : "Невідома"  
  }\n`;  
  txt += `ID коментаря: ${id}\n\n`;  
});  

if (number === 0) {  
  global.VV.showToast("У вас поки немає коментарів.");  
  return;  
}  

const blob = new Blob(  
  [`${authorName}_Comments` + txt],  
  { type: "text/plain;charset=utf-8" }  
);  

const url = URL.createObjectURL(blob);  
const a = document.createElement("a");  

a.href = url;  
a.download = `${authorName}_Comments.txt`;  
a.click();  

URL.revokeObjectURL(url);  

global.VV.showToast("Історію коментарів експортовано!", "success");

} catch (error) {
console.error("Помилка експорту:", error);
global.VV.showToast("Не вдалося експортувати коментарі.", "error");
}
  })
  screenTimePanel.addEventListener("change", saveScreenTimeSettings);
  screenTimePanel
    .querySelector(".screen-time-button-deleted")
    ?.addEventListener("click", () => {
      const dailyLimitInput = screenTimePanel.querySelector(
        "#screen-time-daily-limit-input"
      );
      if (!dailyLimitInput?.value) return;
      dailyLimitInput.value = "";
      void saveScreenTimeSettings();
    });
}

    document.getElementById("need-support-btn")?.addEventListener("click", async () => {
      const currentUser = global.VVState?.currentUser;
      if (!currentUser) return global.VV.showToast("Увійдіть в акаунт", "error");
      try {
        await global.db.ref(`supportRequests/${currentUser.uid}`).set({
          status: "pending",
          timestamp: Date.now()
        });
        global.VV.showToast("Запит на підтримку надіслано", "success");
      } catch (err) {
        global.VV.showToast("Не вдалося надіслати запит", "error");
      }
    });

    document.getElementById("i-am-fine-btn")?.addEventListener("click", async () => {
      const currentUser = global.VVState?.currentUser;
      if (!currentUser) return;
      try {
        await global.db.ref(`supportRequests/${currentUser.uid}`).remove();
        global.VV.showToast("Запит на підтримку скасовано", "info");
      } catch (err) {
        global.VV.showToast("Не вдалося скасувати запит", "error");
      }
    });

    document.getElementById("delete-account-btn")?.addEventListener("click", async () => {
      const currentUser = global.VVState?.currentUser;
      if (!currentUser) return;
      const ok = await global.VV.showConfirmModal({
        title: "Видалення акаунту",
        message: "Ця дія видалить ваш профіль і виведе з акаунту. Ви впевнені?",
        confirmText: "Видалити назавжди",
        danger: true
      });
      if (!ok) return;

      try {
        await global.db.ref(`users/${currentUser.uid}`).remove();
        await global.db.ref(`publicUsers/${currentUser.uid}`).remove();
        await currentUser.delete();
        global.VV.showToast("Акаунт видалено", "info");
        global.VVRouter.navigate("home");
      } catch (err) {
        global.VV.showToast("Для видалення виконайте повторний вхід: " + err.message, "error");
      }
    });
  }

  global.VVViews = global.VVViews || {};
  Object.assign(global.VVViews, {
    initSettingsView,
    populateUserForms
  });
})(window);
