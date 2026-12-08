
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

  // --------------------------------------------------
  // TRANSLATIONS
  // --------------------------------------------------

  function tr(key, fallback) {
    const value = global.t?.(key);

    return value && value !== key
      ? value
      : fallback;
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

    if (name === needle || handle === needle) {
      return 3;
    }

    if (
      name.startsWith(needle) ||
      handle.startsWith(needle)
    ) {
      return 2;
    }

    if (
      name.includes(needle) ||
      handle.includes(needle)
    ) {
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

    const usersMap =
      global.VVState?.allPublicUsersMap || {};

    const matches = Object.entries(usersMap)
      .map(([uid, profile]) => ({
        uid,
        profile,
        score: profile
          ? scoreUser(profile, needle)
          : 0
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        const nameA = String(
          a.profile.name ||
          a.profile.supername ||
          ''
        );

        const nameB = String(
          b.profile.name ||
          b.profile.supername ||
          ''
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
            '[HomeView] User block check error:',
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
          dataset: {
            i18n: 'search-users'
          },
          text: tr(
            'search-users',
            'Користувачі'
          )
        })
      ),

      el(
        'div',
        { className: 'user-search-grid' },

        users.map(({ uid, profile }) =>
          global.VVComponents.createUserCard(
            uid,
            profile,
            {
              onOpen: (targetUid) =>
                global.VVViews.openProfile(targetUid)
            }
          )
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

    modal =
      global.VVElements.createSupportAuthorModal();

    if (!modal) {
      console.error(
        '[HomeView] Не вдалося створити support modal'
      );

      return null;
    }

    document.body.appendChild(modal);

    return modal;
  }

  function showNextSupportRequest() {
    if (isSupportModalOpen) return;

    const nextRequest = supportModalQueue.shift();

    if (!nextRequest) return;

    const modal = initializeSupportModal();

    if (!modal) {
      supportModalQueue.unshift(nextRequest);
      return;
    }

    activeSupportRequestId = nextRequest.requestId;
    activeSupportUserUid = nextRequest.userUid;

    isSupportModalOpen = true;

    modal.classList.remove('hidden');
  }

  async function closeSupportModal() {
    const modal = document.getElementById(
      'support-author-modal'
    );

    const requestId = activeSupportRequestId;
    const userUid = activeSupportUserUid;

    activeSupportRequestId = null;
    activeSupportUserUid = null;

    isSupportModalOpen = false;

    if (modal) {
      modal.classList.add('hidden');
    }

    if (
      requestId &&
      userUid &&
      global.db
    ) {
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
          '[HomeView] Support request update error:',
          error
        );

        global.VV.showToast(
          'Не вдалося оновити запит підтримки',
          'error'
        );
      }
    }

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
            timestamp: Number(
              request.timestamp || 0
            )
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
    if (
      supportRequestsRef &&
      supportRequestsHandler
    ) {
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
      modal.classList.add('hidden');
    }
  }

  // --------------------------------------------------
  // FIREBASE AUTH OBSERVER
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
  // SUPPORT RESOURCES MODAL
  // --------------------------------------------------

  function initializeSupportResourcesModal() {
    let modal = document.getElementById(
      'support-resources-modal'
    );

    if (modal) return modal;

    if (
      typeof global.VVElements?.createSupportResourcesModal !==
      'function'
    ) {
      console.error(
        '[HomeView] createSupportResourcesModal не знайдено'
      );

      return null;
    }

    modal =
      global.VVElements.createSupportResourcesModal();

    if (!modal) {
      console.error(
        '[HomeView] Не вдалося створити resources modal'
      );

      return null;
    }

    document.body.appendChild(modal);

    return modal;
  }

  function openSupportResourcesModal() {
    const resourcesModal =
      initializeSupportResourcesModal();

    if (!resourcesModal) return;

    const authorModal = document.getElementById(
      'support-author-modal'
    );

    // Ховаємо основне вікно, але не закриваємо запит.
    if (authorModal) {
      authorModal.classList.add('hidden');
    }

    resourcesModal.classList.remove('hidden');
  }

  function closeSupportResourcesModal() {
    const resourcesModal = document.getElementById(
      'support-resources-modal'
    );

    if (resourcesModal) {
      resourcesModal.classList.add('hidden');
    }

    // Повертаємо основне вікно, якщо запит ще активний.
    if (activeSupportRequestId && isSupportModalOpen) {
      const authorModal = document.getElementById(
        'support-author-modal'
      );

      authorModal?.classList.remove('hidden');
    }
  }

  function needSupport() {
    openSupportResourcesModal();
  }

  global.needSupport = needSupport;
  global.closeSupportResourcesModal =
    closeSupportResourcesModal;
  // --------------------------------------------------
  // FEED FILTERING
  // --------------------------------------------------

  function filterVideos(allVideosMap, query, currentUser) {
    return Object.entries(allVideosMap)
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
          (
            !currentUser ||
            (
              currentUser.uid !== video.authorUid &&
              currentUser.email !== video.email
            )
          )
        ) {
          return false;
        }

        if (!query) return true;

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
        )
          .toLowerCase()
          .includes(query);

        const authorMatch =
          String(author.name || '')
            .toLowerCase()
            .includes(query) ||
          String(video.author || '')
            .toLowerCase()
            .includes(query);

        return titleMatch || authorMatch;
      });
  }

  async function filterBlockedVideos(entries, currentUser) {
    if (!currentUser?.uid) return entries;

    const visibleEntries = [];

    for (const [key, video] of entries) {
      if (
        video.authorUid &&
        video.authorUid !== currentUser.uid
      ) {
        let allowed = false;

        try {
          allowed = await global.VV.canInteractWithUser(
            currentUser.uid,
            video.authorUid
          );
        } catch (error) {
          console.error(
            '[HomeView] Video block check error:',
            error
          );
        }

        if (!allowed) continue;
      }

      visibleEntries.push([key, video]);
    }

    return visibleEntries;
  }

  // --------------------------------------------------
  // VIDEO CARD RENDERING
  // --------------------------------------------------

  function createFeedVideoCard(key, video) {
    return global.VVComponents.createVideoCard(
      key,
      video,
      {
        onOpen: (videoKey, videoData) =>
          global.VVViews.openVideo(
            videoKey,
            videoData
          ),

        onAuthorClick: (uid) =>
          global.VVViews.openProfile(uid)
      }
    );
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

    const query = String(filterQuery || '')
      .trim()
      .toLowerCase();

    const entries = filterVideos(
      allVideosMap,
      query,
      currentUser
    );

    const visibleEntries = await filterBlockedVideos(
      entries,
      currentUser
    );

    if (renderId !== feedRenderId) return;

    const matchedUsers = query
      ? await findMatchingUsers(
          query,
          currentUser
        )
      : [];

    if (renderId !== feedRenderId) return;

    // HOME FEED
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
            createFeedVideoCard(key, video)
          );
        });
    }

    // POPULAR FEED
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
          const scoreA =
            Number(a[1].boostCount || 0) * 15 +
            Number(a[1].views || 0);

          const scoreB =
            Number(b[1].boostCount || 0) * 15 +
            Number(b[1].views || 0);

          return scoreB - scoreA;
        })
        .forEach(([key, video]) => {
          popularContainer.appendChild(
            createFeedVideoCard(key, video)
          );
        });
    }
  }

  // --------------------------------------------------
  // SEARCH
  // --------------------------------------------------

  function initializeSearch() {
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
      searchContainer?.classList.toggle(
        'has-query',
        Boolean(searchInput?.value.trim())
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

      topNav?.classList.remove(
        'is-search-active'
      );

      searchInput?.blur();
    };

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        syncQueryState();

        renderFeeds(searchInput.value);
      });

      searchInput.addEventListener('focus', () => {
        topNav?.classList.add(
          'is-search-active'
        );
      });

      searchInput.addEventListener('blur', () => {
        if ((global.innerWidth || 0) >= 600) {
          topNav?.classList.remove(
            'is-search-active'
          );
        }
      });

      searchInput.addEventListener(
        'keydown',
        (event) => {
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
        }
      );
    }

    searchToggle?.addEventListener(
      'click',
      openTopSearch
    );

    mobileSearchTrigger?.addEventListener(
      'click',
      openTopSearch
    );

    searchCloseBtn?.addEventListener(
      'click',
      () => {
        const isCompact =
          (global.innerWidth || 0) < 600;

        if (isCompact) {
          closeTopSearch(true);
        } else if (searchInput) {
          searchInput.value = '';

          renderFeeds('');

          syncQueryState();

          searchInput.focus();
        }
      }
    );

    document.addEventListener(
      'pointerdown',
      (event) => {
        if (
          !topNav ||
          !topNav.classList.contains(
            'is-search-active'
          )
        ) {
          return;
        }

        if ((global.innerWidth || 0) >= 600) {
          return;
        }

        if (
          !topNav.contains(event.target) &&
          !searchInput?.value.trim()
        ) {
          closeTopSearch(false);
        }
      }
    );

    syncQueryState();
  }

  // --------------------------------------------------
  // FIREBASE DATA LISTENERS
  // --------------------------------------------------

  function initializeFeedListeners() {
    // Videos
    global.db.ref('feed/videos').on(
      'value',
      (snapshot) => {
        global.VVState.allVideosMap =
          snapshot.val() || {};

        console.log(
          '[HomeView] Videos:',
          Object.keys(
            global.VVState.allVideosMap
          ).length
        );

        const searchInput = document.getElementById(
          'search-input'
        );

        renderFeeds(searchInput?.value || '');
      },
      (error) => {
        console.error(
          '[HomeView] Feed loading error:',
          error
        );
      }
    );

    // Public users
    global.db.ref('publicUsers').on(
      'value',
      (snapshot) => {
        global.VVState.allPublicUsersMap =
          snapshot.val() || {};

        const searchInput = document.getElementById(
          'search-input'
        );

        renderFeeds(searchInput?.value || '');

        global.VVViews.renderPhotosFeed?.();

        global.VVViews.renderStoriesStrip?.();

        global.VVBus?.emit(
          'profiles:updated',
          {}
        );
      },
      (error) => {
        console.error(
          '[HomeView] Public users loading error:',
          error
        );
      }
    );
  }

  // --------------------------------------------------
  // INITIALIZATION
  // --------------------------------------------------

  function initHomeView() {
    if (!global.db) {
      console.error(
        '[HomeView] Firebase Database недоступна'
      );

      return;
    }

    initializeSupportAuthObserver();

    initializeSearch();

    initializeFeedListeners();
  }

  // --------------------------------------------------
  // EXPORTS
  // --------------------------------------------------

  global.VVViews = global.VVViews || {};

  global.VVViews.initHomeView = initHomeView;

  global.VVViews.renderFeeds = renderFeeds;

})(window);
