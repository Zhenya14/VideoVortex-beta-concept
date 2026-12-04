(function (global) {
  'use strict';

  const { clear, el, icon } = global.VV;

  const MAX_USER_RESULTS = 8;
  let feedRenderId = 0;

  function tr(key, fallback) {
    const value = global.t?.(key);
    return value && value !== key ? value : fallback;
  }

  function scoreUser(profile, needle) {
    const name = String(profile?.name || profile?.username || "").toLowerCase();
    const handle = String(profile?.supername || profile?.username || "")
      .replace(/^@+/, "")
      .toLowerCase();

    if (!name && !handle) return 0;
    if (name === needle || handle === needle) return 3;
    if (name.startsWith(needle) || handle.startsWith(needle)) return 2;
    if (name.includes(needle) || handle.includes(needle)) return 1;
    return 0;
  }

  async function findMatchingUsers(query, currentUser) {
    const needle = String(query || "").trim().toLowerCase().replace(/^@+/, "");
    if (!needle) return [];

    const usersMap = global.VVState?.allPublicUsersMap || {};
    const matches = Object.entries(usersMap)
      .map(([uid, profile]) => ({
        uid,
        profile,
        score: profile ? scoreUser(profile, needle) : 0
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const nameA = String(a.profile.name || a.profile.supername || "");
        const nameB = String(b.profile.name || b.profile.supername || "");
        return nameA.localeCompare(nameB);
      })
      .slice(0, MAX_USER_RESULTS);

    const visible = [];

    for (const { uid, profile } of matches) {
      if (currentUser && currentUser.uid !== uid) {
        let allowed = false;

        try {
          allowed = await global.VV.canInteractWithUser(currentUser.uid, uid);
        } catch (error) {
          console.error("Помилка перевірки блокування користувача:", error);
        }

        if (!allowed) continue;
      }

      visible.push({ uid, profile });
    }

    return visible;
  }

  function createUserResultsSection(users) {
    return el(
      "section",
      { className: "user-search-section" },
      el(
        "h3",
        { className: "section-title" },
        icon("person_search"),
        el("span", {
          dataset: { i18n: "search-users" },
          text: tr("search-users", "Користувачі")
        })
      ),
      el(
        "div",
        { className: "user-search-grid" },
        users.map(({ uid, profile }) =>
          global.VVComponents.createUserCard(uid, profile, {
            onOpen: (targetUid) => global.VVViews.openProfile(targetUid)
          })
        )
      )
    );
  }

async function renderFeeds(filterQuery = "") {
  const renderId = ++feedRenderId;
  const homeContainer = document.getElementById("video-container");
  const popularContainer = document.getElementById("popular-videos");

  const allVideosMap = global.VVState?.allVideosMap || {};
  const currentUser = global.VVState?.currentUser;
  const q = filterQuery.trim().toLowerCase();

  // Фільтруємо відео за звичайними умовами
  const entries = Object.entries(allVideosMap).filter(([, v]) => {
    if (!v) return false;

    if (v.expiresAt && Date.now() > Number(v.expiresAt)) {
      return false;
    }

    if (
      v.private &&
      (!currentUser ||
        (currentUser.uid !== v.authorUid &&
         currentUser.email !== v.email))
    ) {
      return false;
    }

    if (!q) return true;

    const author = global.VV.resolveUserDisplay(v.authorUid, {
      name: v.author,
      avatarUrl: v.authorAvatar,
      color: v.authorColor
    });
    const titleMatch = String(v.title || "").toLowerCase().includes(q);
    const authorMatch =
      author.name.toLowerCase().includes(q) ||
      String(v.author || "").toLowerCase().includes(q);

    return titleMatch || authorMatch;
  });

  // Окремо перевіряємо блокування
  const visibleEntries = [];

  for (const [key, video] of entries) {
    if (video.authorUid && currentUser) {
      let allowed = false;

      try {
        allowed = await global.VV.canInteractWithUser(
          currentUser.uid,
          video.authorUid
        );
      } catch (error) {
        console.error("Помилка перевірки блокування:", error);
      }

      // Якщо заблокував хтось із двох користувачів,
      // відео не додається до стрічки
      if (!allowed) continue;
    }

    visibleEntries.push([key, video]);
  }

  if (renderId !== feedRenderId) return;

  // Користувачі, чиї імена або нікнейми збігаються з запитом
  const matchedUsers = q ? await findMatchingUsers(q, currentUser) : [];

  if (renderId !== feedRenderId) return;

  // Головна стрічка
  if (homeContainer) {
    clear(homeContainer);

    if (matchedUsers.length) {
      homeContainer.appendChild(createUserResultsSection(matchedUsers));
    }

    visibleEntries
      .slice()
      .reverse()
      .forEach(([key, video]) => {
        homeContainer.appendChild(
          global.VVComponents.createVideoCard(key, video, {
            onOpen: (k, v) => global.VVViews.openVideo(k, v),
            onAuthorClick: (uid) => global.VVViews.openProfile(uid)
          })
        );
      });
  }

  // Популярні відео
  if (popularContainer) {
    clear(popularContainer);

    if (matchedUsers.length) {
      popularContainer.appendChild(createUserResultsSection(matchedUsers));
    }

    visibleEntries
      .slice()
      .sort((a, b) => {
        const scoreB =
          Number(b[1].boostCount || 0) * 15 +
          Number(b[1].views || 0);

        const scoreA =
          Number(a[1].boostCount || 0) * 15 +
          Number(a[1].views || 0);

        return scoreB - scoreA;
      })
      .forEach(([key, video]) => {
        popularContainer.appendChild(
          global.VVComponents.createVideoCard(key, video, {
            onOpen: (k, v) => global.VVViews.openVideo(k, v),
            onAuthorClick: (uid) => global.VVViews.openProfile(uid)
          })
        );
      });
  }
}


  function initHomeView() {
    if (!global.db) return;

    const topNav = document.querySelector("nav.top-navbar");
    const searchContainer = document.getElementById("search-container");
    const searchInput = document.getElementById("search-input");
    const searchToggle = searchContainer?.querySelector(".search-toggle");
    const searchCloseBtn = document.getElementById("search-close-btn");
    const mobileSearchTrigger = document.getElementById("mobile-search-trigger");

    const syncQueryState = () => {
      const hasQuery = Boolean(searchInput?.value.trim());
      searchContainer?.classList.toggle("has-query", hasQuery);
    };

    const openTopSearch = () => {
      topNav?.classList.add("is-search-active");
      global.requestAnimationFrame(() => {
        searchInput?.focus();
      });
    };

    const closeTopSearch = (clearQuery = true) => {
      if (clearQuery && searchInput && searchInput.value) {
        searchInput.value = "";
        renderFeeds("");
      }
      syncQueryState();
      topNav?.classList.remove("is-search-active");
      searchInput?.blur();
    };

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        syncQueryState();
        renderFeeds(searchInput.value);
      });

      searchInput.addEventListener("focus", () => {
        topNav?.classList.add("is-search-active");
      });

      searchInput.addEventListener("blur", () => {
        if ((global.innerWidth || 0) >= 600) {
          topNav?.classList.remove("is-search-active");
        }
      });

      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          closeTopSearch(true);
        } else if (e.key === "Enter") {
          const activeView = global.VVRouter?.getCurrentView?.();
          if (activeView && activeView !== "home" && activeView !== "popular") {
            global.VVRouter.navigate("home");
          }
          renderFeeds(searchInput.value);
          if ((global.innerWidth || 0) < 600 && searchInput.value.trim()) {
            searchInput.blur();
          }
        }
      });
    }

    searchToggle?.addEventListener("click", () => {
      openTopSearch();
    });

    mobileSearchTrigger?.addEventListener("click", () => {
      openTopSearch();
    });

    searchCloseBtn?.addEventListener("click", () => {
      const isCompact = (global.innerWidth || 0) < 600;
      if (isCompact) {
        closeTopSearch(true);
      } else {
        if (searchInput) {
          searchInput.value = "";
          renderFeeds("");
          syncQueryState();
          searchInput.focus();
        }
      }
    });

    document.addEventListener("pointerdown", (e) => {
      if (!topNav || !topNav.classList.contains("is-search-active")) return;
      if ((global.innerWidth || 0) >= 600) return;
      if (!topNav.contains(e.target) && !searchInput?.value.trim()) {
        closeTopSearch(false);
      }
    });

    syncQueryState();

    global.db.ref("feed/videos").on(
  "value",
  (snapshot) => {
    global.VVState.allVideosMap = snapshot.val() || {};

    console.log("Відео:", Object.keys(global.VVState.allVideosMap).length);

    renderFeeds(searchInput?.value || "");
  },
  (error) => {
    console.error("Помилка завантаження:", error);
  }
);

    global.db.ref("publicUsers").on(
      "value",
      (snapshot) => {
        global.VVState.allPublicUsersMap = snapshot.val() || {};
        renderFeeds(searchInput?.value || "");
        global.VVViews.renderPhotosFeed?.();
        global.VVViews.renderStoriesStrip?.();
        global.VVBus?.emit("profiles:updated", {});
      },
      () => {}
    );
  }

  global.VVViews = global.VVViews || {};
  global.VVViews.initHomeView = initHomeView;
  global.VVViews.renderFeeds = renderFeeds;
})(window);