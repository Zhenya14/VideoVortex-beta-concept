(function (global) {
  "use strict";

  let active = null; // { type, title, targetEl }
  let observer = null;
  let visible = false;
  let brandPulseTimer = null;
  let brandRestoreTimer = null;
  let lastSignature = "";
  let revision = 0;

  function navBrand() {
    return document.querySelector(".nav-brand");
  }

  function navHeight() {
    const nav = document.querySelector("nav.top-navbar");
    return nav ? nav.getBoundingClientRect().height : 64;
  }

  function pulseBrand() {
    const brand = navBrand();
    if (!brand) return;

    brand.classList.remove("is-switching");
    void brand.offsetWidth;
    brand.classList.add("is-switching");

    if (brandPulseTimer) clearTimeout(brandPulseTimer);
    brandPulseTimer = setTimeout(() => {
      brand.classList.remove("is-switching");
      brandPulseTimer = null;
    }, 280);
  }

  function animateBrandRestore() {
    const brand = navBrand();
    if (!brand) return;

    brand.classList.remove("is-restoring");
    void brand.offsetWidth;
    brand.classList.add("is-restoring");

    if (brandRestoreTimer) clearTimeout(brandRestoreTimer);
    brandRestoreTimer = setTimeout(() => {
      brand.classList.remove("is-restoring");
      brandRestoreTimer = null;
    }, 340);
  }

  function contentSignature() {
    if (!active) return "";
    return [active.revision, active.type, active.title, active.avatarUrl, active.avatarColor].join("|");
  }

  function renderAvatar(avatarEl) {
    if (!avatarEl) return;
    avatarEl.innerHTML = "";
    avatarEl.classList.add("hidden");
    avatarEl.style.background = "";
    avatarEl.style.color = "";

    if (!active || active.type !== "profile") return;

    const url = active.avatarUrl || "";
    const name = active.title || "";
    const color = active.avatarColor || "var(--accent-primary)";

    avatarEl.classList.remove("hidden");
    if (url) {
      const img = document.createElement("img");
      img.src = url;
      img.alt = "";
      avatarEl.appendChild(img);
      return;
    }

    avatarEl.style.background = color;
    avatarEl.textContent = (name.trim().charAt(0) || "?").toUpperCase();
  }

  function setVisible(nextVisible) {
    const brand = navBrand();
    const wrap = document.getElementById("nav-dynamic-wrap");
    const titleEl = document.getElementById("nav-dynamic-title");
    const avatarEl = document.getElementById("nav-dynamic-avatar");
    if (!brand || !wrap || !titleEl) return;

    if (nextVisible && active?.title) {
      titleEl.textContent = active.title;
      titleEl.title = active.title;
      renderAvatar(avatarEl);

      const signature = contentSignature();
      const changed = !visible || signature !== lastSignature;

      if (!visible) {
        wrap.classList.remove("hidden");
        brand.classList.add("is-dynamic");
        brand.dataset.dynamicActive = "true";
        brand.setAttribute("aria-label", "Повернутися вгору");
      }

      if (changed) pulseBrand();

      lastSignature = signature;
      visible = true;
      return;
    }

    if (visible) {
      wrap.classList.add("hidden");
      brand.classList.remove("is-dynamic");
      brand.dataset.dynamicActive = "false";
      brand.removeAttribute("aria-label");
      if (avatarEl) {
        avatarEl.innerHTML = "";
        avatarEl.classList.add("hidden");
      }
      pulseBrand();
      animateBrandRestore();
    }
    lastSignature = "";
    visible = false;
  }

  function disconnectObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function evaluate() {
    if (!active?.targetEl || !active.targetEl.isConnected) {
      setVisible(false);
      return;
    }
    const rect = active.targetEl.getBoundingClientRect();
    const threshold = navHeight() + 8;
    setVisible(rect.bottom <= threshold);
  }

  function observeTarget() {
    disconnectObserver();
    if (!active?.targetEl || typeof global.IntersectionObserver !== "function") {
      evaluate();
      return;
    }

    const marginTop = Math.round(navHeight() + 8);
    observer = new global.IntersectionObserver(
      () => evaluate(),
      {
        root: null,
        threshold: [0, 1],
        rootMargin: `-${marginTop}px 0px 0px 0px`
      }
    );
    observer.observe(active.targetEl);
    evaluate();
  }

  function clear() {
    disconnectObserver();
    active = null;
    setVisible(false);
  }

  function set(config) {
    revision += 1;
    const next = {
      revision,
      type: config?.type || "",
      title: String(config?.title || "").trim(),
      targetEl: config?.targetEl || null,
      avatarUrl: config?.avatarUrl || "",
      avatarColor: config?.avatarColor || ""
    };

    if (!next.title || !next.targetEl) {
      clear();
      return;
    }

    disconnectObserver();
    active = next;
    observeTarget();
  }

  function scrollToTarget() {
    if (!active) return;

    const reduced = document.body.classList.contains("reduced-motion") ||
      Boolean(global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    const behavior = reduced ? "auto" : "smooth";

    if (active.type === "video") {
      const player = document.querySelector("#spa-video-content .player-wrapper") ||
        document.querySelector("#spa-video-content video") ||
        active.targetEl;
      const top = Math.max(0, global.scrollY + player.getBoundingClientRect().top - navHeight() - 16);
      global.scrollTo({ top, behavior });
      return;
    }

    if (active.type === "profile") {
      global.scrollTo({ top: 0, behavior });
      return;
    }

    const top = Math.max(0, global.scrollY + active.targetEl.getBoundingClientRect().top - navHeight() - 16);
    global.scrollTo({ top, behavior });
  }

  // Fallback for browsers/environments without reliable IO behavior
  let ticking = false;
  function onScroll() {
    if (!active || ticking) return;
    ticking = true;
    global.requestAnimationFrame(() => {
      ticking = false;
      evaluate();
    });
  }

  global.addEventListener("scroll", onScroll, { passive: true });
  global.addEventListener("resize", () => { if (active) observeTarget(); }, { passive: true });

  global.VVBus?.on("router:change", ({ view }) => {
    if (view !== "video" && view !== "profile") clear();
  });

  global.VVDynamicHeader = { set, clear, scrollToTarget, getActive: () => active };
})(window);
