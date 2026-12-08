
(function (global) {
  'use strict';

  const { clear, el, icon } = global.VV;

  const MAX_USER_RESULTS = 8;

  let feedRenderId = 0;

  // Support requests
  let supportRequestsRef = null;
  let supportRequestsHandler = null;
  let supportAuthObserverInitialized = false;
  let activeSupportRequestId = null;
  let activeSupportUserUid = null;
  let supportModalQueue = [];
  let isSupportModalOpen = false;

  function tr(key, fallback) {
    const value = global.t?.(key);
    return value && value !== key ? value : fallback;
  }

  // --------------------------------------------------
  // USER SEARCH
  // --------------------------------------------------

  function scoreUser(profile, needle) {
    const name = String(
      profile?.name || profile?.username || ''
    ).toLowerCase();

    const handle = String(
      profile?.supername || profile?.username || ''
    )
      .replace(/^@+/, '')
      .toLowerCase();

    if (!name && !handle) return 0;

    if (name === needle || handle === needle) return 3;

    if (name.startsWith(needle) || handle.startsWith(needle)) {
      return 2;
    }

    if (name.includes(needle) || handle.includes(needle)) {
      return 1;
    }

    return 0;
  }

  async function findMatchingUsers(query, currentUser) {
    const needle = String(query || '')
      .trim()
      .toLowerCase()
      .replace(/^@+/, '');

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
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        const nameA = String(
          a.profile.name || a.profile.supername || ''
        );

        const nameB = String(
          b.profile.name || b.profile.supername || ''
        );

        return nameA.localeCompare(nameB);
      })
      .slice(0, MAX_USER_RESULTS);

    const visible = [];

    for (const { uid, profile } of matches) {
      if (currentUser && currentUser.uid !== uid) {
        let allowed = false;

        try {
          allowed = await global.VV.canInteractWithUser(
            currentUser.uid,
            uid
          );
        } catch (error) {
          console.error(
            'Помилка перевірки блокування користувача:',
            error
          );
        }

        if (!allowed) continue;
      }

      visible.push({ uid, profile });
    }

    return visible;
  }

  function createUserResultsSection(users) {
    return el(
      'section',
      { className: 'user-search-section' },

      el(
        'h3',
        { className: 'section-title' },
        icon('person_search'),
        el('span', {
          dataset: { i18n: 'search-users' },
          text: tr('search-users', 'Користувачі')
        })
      ),

      el(
        'div',
        { className: 'user-search-grid' },

        users.map(({ uid, profile }) =>
          global.VVComponents.createUserCard(uid, profile, {
            onOpen: (targetUid) =>
              global.VVViews.openProfile(targetUid)
          })
        )
      )
    );
  }

  // --------------------------------------------------
  // SUPPORT MODAL
  // --------------------------------------------------

  function initializeSupportModal() {
    let modal = document.getElementById(
      'support-author-modal'
    );

    if (modal) return modal;

    if (
      typeof global.VVElements?.createSupportAuthorModal !==
      'function'
    ) {
      console.error(
        '[HomeView] createSupportAuthorModal не знайдено'
      );

      return null;
    }

    modal = global.VVElements.createSupportAuthorModal();

    if (!modal) return null;

    document.body.appendChild(modal);

    return modal;
  }

  function showNextSupportRequest() {
    if (isSupportModalOpen) return;

    const nextRequest = supportModalQueue.shift();

    if (!nextRequest) return;

    const modal = initializeSupportModal();

    if (!modal) return;

    activeSupportRequestId = nextRequest.requestId;
    activeSupportUserUid = nextRequest.userUid;
    isSupportModalOpen = true;

    modal.style.display = 'flex';
    modal.classList.add('active');
  }

  async function closeSupportModal() {
    const modal = document.getElementById(
      'support-author-modal'
    );

    const requestId = activeSupportRequestId;
    const userUid = activeSupportUserUid;

    activeSupportRequestId = null;
    isSupportModalOpen = false;

    if (modal) {
      modal.classList.remove('active');
      modal.style.display = 'none';
    }

    if (requestId && userUid && global.db) {
      try {
        await global.db
          .ref(
            `supportRequests/${userUid}/${requestId}`
          )
          .update({
            status: 'read',
            readAt:
              global.firebase.database.ServerValue.TIMESTAMP
          });
      } catch (error) {
        console.error(
          '[HomeView] Помилка оновлення запиту:',
          error
        );

        global.VV.showToast(
          'Не вдалося оновити запит підтримки',
          'error'
        );
      }
    }

    // Показуємо наступний запит після закриття попереднього.
    showNextSupportRequest();
  }

  global.closeSupportModal = closeSupportModal;

  // --------------------------------------------------
  // SUPPORT REQUESTS LISTENER
  // --------------------------------------------------

  function startSupportRequestsListener(uid) {
    if (!uid || !global.db) return;

    stopSupportRequestsListener();

    activeSupportUserUid = uid;

    initializeSupportModal();

    supportRequestsRef = global.db.ref(
      `supportRequests/${uid}`
    );

    supportRequestsHandler = (snapshot) => {
      const pendingRequests = [];

      snapshot.forEach((child) => {
        const request = child.val();

        if (
          request &&
          request.status === 'pending'
        ) {
          pendingRequests.push({
            requestId: child.key,
            userUid: uid,
            timestamp: Number(request.timestamp || 0)
          });
        }
      });

      pendingRequests.sort(
        (a, b) => a.timestamp - b.timestamp
      );

      const knownIds = new Set([
        activeSupportRequestId,
        ...supportModalQueue.map(
          (item) => item.requestId
        )
      ]);

      pendingRequests.forEach((request) => {
        if (!knownIds.has(request.requestId)) {
          supportModalQueue.push(request);
        }
      });

      showNextSupportRequest();
    };

    supportRequestsRef.on(
      'value',
      supportRequestsHandler,
      (error) => {
        console.error(
          '[HomeView] Support listener error:',
          error
        );
      }
    );
  }

  function stopSupportRequestsListener() {
    if (supportRequestsRef && supportRequestsHandler) {
      supportRequestsRef.off(
        'value',
        supportRequestsHandler
      );
    }

    supportRequestsRef = null;
    supportRequestsHandler = null;

    supportModalQueue = [];
    activeSupportRequestId = null;
    activeSupportUserUid = null;
    isSupportModalOpen = false;

    const modal = document.getElementById(
      'support-author-modal'
    );

    if (modal) {
      modal.classList.remove('active');
      modal.style.display = 'none';
    }
  }

  // --------------------------------------------------
  // AUTH OBSERVER
  // --------------------------------------------------

  function initializeSupportAuthObserver() {
    if (supportAuthObserverInitialized) return;

    const auth = global.firebase?.auth?.();

    if (!auth?.onAuthStateChanged) {
      console.error(
        '[HomeView] Firebase Auth недоступний'
      );

      return;
    }

    supportAuthObserverInitialized = true;

    auth.onAuthStateChanged((user) => {
      stopSupportRequestsListener();

      if (user?.uid) {
        startSupportRequestsListener(user.uid);
      }
    });
  }

  // --------------------------------------------------
  // FEED RENDERING
  // --------------------------------------------------

  async function renderFeeds(filterQuery = '') {
    const renderId = ++feedRenderId;

    const homeContainer = document.getElementById(
      'video-container'
    );

    const popularContainer = document.getElementById(
      'popular-videos'
    );

    const allVideosMap =
      global.VVState?.allVideosMap || {};

    const currentUser =
      global.VVState?.currentUser;

    const q = String(filterQuery || '')
      .trim()
      .toLowerCase();

    const entries = Object.entries(allVideosMap)
      .filter(([, video]) => {
        if (!video) return false;

        if (
          video.expiresAt &&
          Date.now() > Number(video.expiresAt)
        ) {
          return false;
        }

        if (
          video.private &&
          (!currentUser ||
            (
              currentUser.uid !== video.authorUid &&
              currentUser.email !== video.email
            ))
        ) {
          return false;
        }

        if (!q) return true;

        const author = global.VV.resolveUserDisplay(
          video.authorUid,
          {
            name: video.author,
            avatarUrl: video.authorAvatar,
            color: video.authorColor
          }
        );

        const titleMatch = String(
          video.title || ''
        ).toLowerCase().includes(q);

        const authorMatch =
          author.name.toLowerCase().includes(q) ||
          String(video.author || '')
            .toLowerCase()
            .includes(q);

        return titleMatch || authorMatch;
      });

    // Перевірка блокувань.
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
          console.error(
            'Помилка перевірки блокування:',
            error
          );
        }

        if (!allowed) continue;
      }

      visibleEntries.push([key, video]);
    }

    if (renderId !== feedRenderId) return;

    // Пошук користувачів.
    const matchedUsers = q
      ? await findMatchingUsers(q, currentUser)
      : [];

    if (renderId !== feedRenderId) return;

    // Головна стрічка.
    if (homeContainer) {
      clear(homeContainer);

      if (matchedUsers.length) {
        homeContainer.appendChild(
          createUserResultsSection(matchedUsers)
        );
      }

      visibleEntries
        .slice()
        .reverse()
        .forEach(([key, video]) => {
          homeContainer.appendChild(
            global.VVComponents.createVideoCard(
              key,
              video,
              {
                onOpen: (k, v) =>
                  global.VVViews.openVideo(k, v),

                onAuthorClick: (uid) =>
                  global.VVViews.openProfile(uid)
              }
            )
          );
        });
    }

    // Популярні відео.
    if (popularContainer) {
      clear(popularContainer);

      if (matchedUsers.length) {
        popularContainer.appendChild(
          createUserResultsSection(matchedUsers)
        );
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
            global.VVComponents.createVideoCard(
              key,
              video,
              {
                onOpen: (k, v) =>
                  global.VVViews.openVideo(k, v),

                onAuthorClick: (uid) =>
                  global.VVViews.openProfile(uid)
              }
            )
          );
        });
    }
  }

  // --------------------------------------------------
  // HOME VIEW INITIALIZATION
  // --------------------------------------------------

  function initHomeView() {
    if (!global.db) return;

    initializeSupportAuthObserver();

    const topNav = document.querySelector(
      'nav.top-navbar'
    );

    const searchContainer = document.getElementById(
      'search-container'
    );

    const searchInput = document.getElementById(
      'search-input'
    );

    const searchToggle =
      searchContainer?.querySelector('.search-toggle');

    const searchCloseBtn = document.getElementById(
      'search-close-btn'
    );

    const mobileSearchTrigger = document.getElementById(
      'mobile-search-trigger'
    );

    const syncQueryState = () => {
      const hasQuery = Boolean(
        searchInput?.value.trim()
      );

      searchContainer?.classList.toggle(
        'has-query',
        hasQuery
      );
    };

    const openTopSearch = () => {
      topNav?.classList.add('is-search-active');

      global.requestAnimationFrame(() => {
        searchInput?.focus();
      });
    };

    const closeTopSearch = (clearQuery = true) => {
      if (
        clearQuery &&
        searchInput &&
        searchInput.value
      ) {
        searchInput.value = '';
        renderFeeds('');
      }

      syncQueryState();

      topNav?.classList.remove('is-search-active');

      searchInput?.blur();
    };

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        syncQueryState();
        renderFeeds(searchInput.value);
      });

      searchInput.addEventListener('focus', () => {
        topNav?.classList.add('is-search-active');
      });

      searchInput.addEventListener('blur', () => {
        if ((global.innerWidth || 0) >= 600) {
          topNav?.classList.remove(
            'is-search-active'
          );
        }
      });

      searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeTopSearch(true);
        } else if (event.key === 'Enter') {
          const activeView =
            global.VVRouter?.getCurrentView?.();

          if (
            activeView &&
            activeView !== 'home' &&
            activeView !== 'popular'
          ) {
            global.VVRouter.navigate('home');
          }

          renderFeeds(searchInput.value);

          if (
            (global.innerWidth || 0) < 600 &&
            searchInput.value.trim()
          ) {
            searchInput.blur();
          }
        }
      });
    }

    searchToggle?.addEventListener('click', () => {
      openTopSearch();
    });

    mobileSearchTrigger?.addEventListener('click', () => {
      openTopSearch();
    });

    searchCloseBtn?.addEventListener('click', () => {
      const isCompact =
        (global.innerWidth || 0) < 600;

      if (isCompact) {
        closeTopSearch(true);
      } else {
        if (searchInput) {
          searchInput.value = '';
          renderFeeds('');
          syncQueryState();
          searchInput.focus();
        }
      }
    });

    document.addEventListener('pointerdown', (event) => {
      if (
        !topNav ||
        !topNav.classList.contains('is-search-active')
      ) {
        return;
      }

      if ((global.innerWidth || 0) >= 600) return;

      if (
        !topNav.contains(event.target) &&
        !searchInput?.value.trim()
      ) {
        closeTopSearch(false);
      }
    });

    syncQueryState();

    // Feed videos.
    global.db.ref('feed/videos').on(
      'value',
      (snapshot) => {
        global.VVState.allVideosMap =
          snapshot.val() || {};

        console.log(
          'Відео:',
          Object.keys(global.VVState.allVideosMap).length
        );

        renderFeeds(searchInput?.value || '');
      },
      (error) => {
        console.error(
          'Помилка завантаження:',
          error
        );
      }
    );

    // Public users.
    global.db.ref('publicUsers').on(
      'value',
      (snapshot) => {
        global.VVState.allPublicUsersMap =
          snapshot.val() || {};

        renderFeeds(searchInput?.value || '');

        global.VVViews.renderPhotosFeed?.();
        global.VVViews.renderStoriesStrip?.();

        global.VVBus?.emit('profiles:updated', {});
      },
      () => {}
    );
  }

  // --------------------------------------------------
  // EXPORTS
  // --------------------------------------------------

  global.VVViews = global.VVViews || {};

  global.VVViews.initHomeView = initHomeView;
  global.VVViews.renderFeeds = renderFeeds;

})(window);
