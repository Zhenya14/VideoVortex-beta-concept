
(function (global) {
  'use strict';

  const {
    el,
    clear,
    icon,
    applyAvatarElement,
    applyWallpaperElement
  } = global.VV;

  let activeProfileRefs = [];
  let profileRequestId = 0;

  function tr(key, fallback) {
    const val = global.t?.(key);
    return val && val !== key ? val : fallback;
  }

  function detachProfileRefs() {
    activeProfileRefs.forEach((ref) => {
      try {
        ref.off();
      } catch (e) {}
    });

    activeProfileRefs = [];
  }

  function createStatBlock(baseKey, initialCount) {
    const valEl = el("div", {
      className: "profile-nt-stat-val",
      text: String(initialCount)
    });

    const labelEl = el("div", {
      className: "profile-nt-stat-label"
    });

    if (typeof global.renderPluralStatLabel === "function") {
      global.renderPluralStatLabel(labelEl, baseKey, initialCount);
    } else {
      labelEl.textContent = baseKey;
    }

    const blockEl = el(
      "div",
      { className: "profile-nt-stat" },
      valEl,
      labelEl
    );

    const update = (count) => {
      const n = Number(count || 0);

      valEl.textContent = String(n);

      if (typeof global.renderPluralStatLabel === "function") {
        global.renderPluralStatLabel(labelEl, baseKey, n);
      } else {
        labelEl.textContent = baseKey;
      }
    };

    return { blockEl, update };
  }

  function createUnavailableNotice(message) {
    return global.VVComponents.createEmptyNotice(
      message,
      "profile-unavailable"
    );
  }

  async function openProfile(uid, pushState = true) {
    if (!uid || !global.db) return;

    detachProfileRefs();

    const requestId = ++profileRequestId;

    const container = document.getElementById("spa-profile-content");
    if (!container) return;

    global.VVRouter.navigate(
      "profile",
      { profileUid: uid },
      pushState
    );

    clear(container);

    container.appendChild(
      el("div", {
        className: "panel-card",
        dataset: { i18n: "profile-loading" },
        text: tr("profile-loading", "Завантаження профілю...")
      })
    );

    let pubSnap = null;
    let userSnap = null;

    let accessStatus = "allowed";
    let accessProfile = null;

    const currentUser = global.VVState?.currentUser;

    const isOwnProfile = Boolean(
      currentUser && currentUser.uid === uid
    );

    // Завантаження профілю та перевірка доступу
    try {
      if (isOwnProfile) {
        [pubSnap, userSnap] = await Promise.all([
          global.db.ref(`publicUsers/${uid}`).once("value"),
          global.db.ref(`users/${uid}`).once("value")
        ]);

      } else if (currentUser) {
        // Перевіряємо блокування через Cloud Function
        const functions = global.firebase
          .app()
          .functions("europe-west1");

        const callable = functions.httpsCallable("getProfileAccess");

        const result = await callable({ uid });

        if (requestId !== profileRequestId) return;

        accessStatus = result.data?.status || "";
        accessProfile = result.data?.profile || null;

        if (
          accessStatus === "blocked_by_other" ||
          accessStatus === "blocked_by_me"
        ) {
          // Не читаємо publicUsers напряму.
          // Використовуємо тільки дані, повернуті сервером.
          pubSnap = null;
          userSnap = null;

        } else if (accessStatus === "allowed") {
          pubSnap = await global.db
            .ref(`publicUsers/${uid}`)
            .once("value");

        } else {
          throw new Error("Невідомий статус доступу до профілю");
        }

      } else {
        // Гість може переглядати тільки доступний публічний профіль
        pubSnap = await global.db
          .ref(`publicUsers/${uid}`)
          .once("value");
      }

    } catch (error) {
      console.error("Помилка завантаження профілю:", error);

      if (requestId !== profileRequestId) return;

      clear(container);

      container.appendChild(
        createUnavailableNotice(
          tr(
            "profile-load-error",
            "Не вдалося завантажити профіль."
          )
        )
      );

      return;
    }

    if (requestId !== profileRequestId) return;

    const isBlockedByOther =
      accessStatus === "blocked_by_other";

    const isBlockedByMe =
      accessStatus === "blocked_by_me";

    const accountExists = Boolean(
      isBlockedByOther ||
      isBlockedByMe ||
      pubSnap?.exists() ||
      userSnap?.exists()
    );

    const profile = {
      ...(userSnap?.val() || {}),
      ...(pubSnap?.val() || {}),
      ...(accessProfile || {})
    };

    // Статуси доступу
    const isUnavailable =
      !accountExists || isBlockedByOther;

    const isContentUnavailable =
      isUnavailable || isBlockedByMe;

    const displayName = isUnavailable
      ? tr("account-not-found", "Акаунт не знайдено")
      : profile.name || profile.username || "Користувач";

    const supername = profile.supername
      ? `@${String(profile.supername).replace(/^@+/, "")}`
      : "";

    const isPrivate =
      accountExists &&
      !isContentUnavailable &&
      profile.privateProfile === true &&
      !isOwnProfile;

    const rawWallpaper =
      profile.wallpaper ||
      profile.wallpaperUrl ||
      profile.wallpaperId ||
      "";

    const bioText = isContentUnavailable
      ? ""
      : String(profile.bio || profile.description || "").trim();

    // Банер профілю
    const bannerEl = el(
      "div",
      { className: "profile-nt-banner" },
      el("div", { className: "profile-nt-banner-scrim" })
    );

    if (!isContentUnavailable) {
      applyWallpaperElement(bannerEl, rawWallpaper);
    }

    // Аватар профілю
    const profAvatarEl = el("div", {
      className:
        "profile-avatar profile-nt-avatar" +
        (isUnavailable ? " profile-avatar-unavailable" : "")
    });

    if (isUnavailable) {
      profAvatarEl.textContent = "❌️";

      if (profile.color) {
        profAvatarEl.style.backgroundColor = profile.color;
      }
    } else {
      applyAvatarElement(profAvatarEl, {
        avatarId: profile.avatarId,
        avatarUrl: profile.avatar,
        name: profile.name || profile.username || "Користувач",
        color: profile.color
      });
    }

    // Статистика
    const statVideos = createStatBlock("videos", 0);
    const statPosts = createStatBlock("posts", 0);
    const statSubs = createStatBlock("subscribers", 0);

    const isAuthorized = Boolean(
      global.VVState?.isAuthorized?.()
    );

    // Підписники
    if (!isContentUnavailable) {
      const subsRef = global.db.ref(`subscribers/${uid}`);

      activeProfileRefs.push(subsRef);

      subsRef.on(
        "value",
        (snap) => {
          if (requestId !== profileRequestId) return;

          statSubs.update(snap.numChildren());
        },
        (error) => {
          console.error("Помилка завантаження підписників:", error);
        }
      );
    }

    // Кнопка редагування
    const editProfileBtn = isOwnProfile
      ? el(
          "button",
          {
            type: "button",
            className: "btn",
            onClick: () => {
              global.VVRouter.navigate("settings");
              global.VVBus?.emit("settings:select-tab", "profile");
            }
          },
          icon("edit"),
          el("span", {
            dataset: { i18n: "edit-profile" },
            text: tr("edit-profile", "Редагувати профіль")
          })
        )
      : null;

    // Кнопка підписки
    const subTextEl = el("span", {
      text: global.VVState?.subscribedUids?.has(uid)
        ? tr("subscribed", "Ви підписані")
        : tr("subscribe", "Підписатися")
    });

    const subscribeBtn =
      isAuthorized &&
      !isOwnProfile &&
      !isContentUnavailable
        ? el(
            "button",
            {
              type: "button",
              className: global.VVState?.subscribedUids?.has(uid)
                ? "btn"
                : "btn btn-primary",

              onClick: async () => {
                try {
                  await global.VVState.toggleSubscribe(uid, {
                    name: displayName
                  });

                  const nowSub =
                    global.VVState.subscribedUids.has(uid);

                  subscribeBtn.className = nowSub
                    ? "btn"
                    : "btn btn-primary";

                  subTextEl.textContent = nowSub
                    ? tr("subscribed", "Ви підписані")
                    : tr("subscribe", "Підписатися");

                } catch (error) {
                  console.error("Помилка підписки:", error);

                  global.VV.showToast(
                    tr(
                      "subscribe-error",
                      "Не вдалося змінити підписку"
                    ),
                    "error"
                  );
                }
              }
            },
            icon("notifications_active"),
            subTextEl
          )
        : null;

    // Кнопка блокування
    const blockLabelEl = el("span", {
      text: tr("block", "Заблокувати")
    });

    const blockBtn =
      isAuthorized && !isOwnProfile
        ? el(
            "button",
            {
              type: "button",
              className: "btn btn-danger",

              onClick: async () => {
                try {
                  const nowBlocked =
                    await global.VV.isUserBlockedByMe(
                      currentUser.uid,
                      uid
                    );

                  if (nowBlocked) {
                    await global.db
                      .ref(
                        `users/${currentUser.uid}/blockedUsers/${uid}`
                      )
                      .remove();

                    blockLabelEl.textContent = tr(
                      "block",
                      "Заблокувати"
                    );

                    global.VV.showToast(
                      tr(
                        "user-unblocked",
                        "Користувача розблоковано"
                      ),
                      "success"
                    );

                  } else {
                    await global.db
                      .ref(
                        `users/${currentUser.uid}/blockedUsers/${uid}`
                      )
                      .set({
                        blocked: true,
                        uid,
                        userName:
                          profile.name ||
                          profile.username ||
                          "Користувач"
                      });

                    blockLabelEl.textContent = tr(
                      "unblock-user",
                      "Розблокувати"
                    );

                    global.VV.showToast(
                      tr(
                        "user-blocked",
                        "Користувача заблоковано"
                      ),
                      "success"
                    );
                  }

                } catch (error) {
                  console.error("Помилка блокування:", error);

                  global.VV.showToast(
                    tr(
                      "block-error",
                      "Не вдалося оновити блокування"
                    ),
                    "error"
                  );
                }
              }
            },
            icon("block"),
            blockLabelEl
          )
        : null;

    if (blockBtn && currentUser) {
      global.VV.isUserBlockedByMe(
        currentUser.uid,
        uid
      ).then((blocked) => {
        if (requestId !== profileRequestId) return;

        blockLabelEl.textContent = blocked
          ? tr("unblock-user", "Розблокувати")
          : tr("block", "Заблокувати");

      }).catch((error) => {
        console.error("Помилка перевірки блокування:", error);
      });
    }

    // Кнопка поширення профілю
    const shareProfileBtn = el(
      "button",
      {
        type: "button",
        className: "btn",

        onClick: () => {
          const url = new URL(global.location.href);

          url.search = `?profile=${encodeURIComponent(uid)}`;

          if (!navigator.clipboard?.writeText) {
            global.VV.showToast(
              tr(
                "clipboard-unavailable",
                "Буфер обміну недоступний"
              ),
              "warning"
            );
            return;
          }

          navigator.clipboard
            .writeText(url.toString())
            .then(() => {
              global.VV.showToast(
                tr(
                  "profile-link-copied",
                  "Посилання на профіль скопійовано"
                ),
                "success"
              );
            })
            .catch(() => {
              global.VV.showToast(
                tr(
                  "profile-link-copy-error",
                  "Не вдалося скопіювати посилання"
                ),
                "warning"
              );
            });
        }
      },
      icon("share"),
      el("span", {
        dataset: { i18n: "shareBtn" },
        text: tr("shareBtn", "Поділитися")
      })
    );

    // Контейнери вкладок
    const videosGrid = el("div", {
      className: "video-container"
    });

    const postsGrid = el("div", {
      className: "photos-grid"
    });

    const archiveTbody = el("tbody");

    const repostsGrid = el("div", {
      className: "video-container"
    });

    const tabSecVideos = el(
      "section",
      { className: "profile-tab-section active" },
      videosGrid
    );

    const tabSecPosts = el(
      "section",
      { className: "profile-tab-section" },
      postsGrid
    );

    const tabSecArchive = el(
      "section",
      { className: "profile-tab-section" },
      el(
        "div",
        {
          className: "panel-card",
          style: { overflowX: "auto" }
        },
        el(
          "table",
          { className: "archive-table" },
          el(
            "thead",
            null,
            el(
              "tr",
              null,
              el("th", { text: "Файл" }),
              el("th", { text: "Дата" }),
              el("th", { text: "Дії" })
            )
          ),
          archiveTbody
        )
      )
    );

    const tabSecReposts = el(
      "section",
      { className: "profile-tab-section" },
      repostsGrid
    );

    const tabSections = {
      videos: tabSecVideos,
      posts: tabSecPosts,
      archive: tabSecArchive,
      reposts: tabSecReposts
    };

    const tabTitles = {
      videos: {
        key: "profile-user-videos",
        fallback: "Відео користувача"
      },
      posts: {
        key: "profile-tab-posts",
        fallback: "Дописи"
      },
      archive: {
        key: "profile-tab-archive",
        fallback: "ZIP Архіви"
      },
      reposts: {
        key: "profile-tab-reposts",
        fallback: "Репости"
      }
    };

    const mainTitleEl = el("h2", {
      className: "profile-nt-section-title",
      dataset: { i18n: tabTitles.videos.key },
      text: tr(
        tabTitles.videos.key,
        tabTitles.videos.fallback
      )
    });

    const tabButtons = {};

    const switchTab = (tabKey) => {
      Object.entries(tabButtons).forEach(([key, btn]) => {
        btn.classList.toggle("active", key === tabKey);
      });

      Object.entries(tabSections).forEach(([key, section]) => {
        section.classList.toggle("active", key === tabKey);
      });

      const meta = tabTitles[tabKey] || tabTitles.videos;

      mainTitleEl.dataset.i18n = meta.key;
      mainTitleEl.textContent = tr(meta.key, meta.fallback);
    };

    tabButtons.videos = el(
      "button",
      {
        type: "button",
        className: "tab-btn active",
        onClick: () => switchTab("videos")
      },
      icon("smart_display"),
      el("span", {
        dataset: { i18n: "profile-tab-videos" },
        text: tr("profile-tab-videos", "Відео")
      })
    );

    tabButtons.posts = el(
      "button",
      {
        type: "button",
        className: "tab-btn",
        onClick: () => switchTab("posts")
      },
      icon("photo_library"),
      el("span", {
        dataset: { i18n: "profile-tab-posts" },
        text: tr("profile-tab-posts", "Дописи")
      })
    );

    tabButtons.archive = el(
      "button",
      {
        type: "button",
        className: "tab-btn",
        onClick: () => switchTab("archive")
      },
      icon("folder_zip"),
      el("span", {
        dataset: { i18n: "profile-tab-archive" },
        text: tr("profile-tab-archive", "ZIP Архіви")
      })
    );

    tabButtons.reposts = el(
      "button",
      {
        type: "button",
        className: "tab-btn",
        onClick: () => switchTab("reposts")
      },
      icon("repeat"),
      el("span", {
        dataset: { i18n: "profile-tab-reposts" },
        text: tr("profile-tab-reposts", "Репости")
      })
    );

    // Завантаження вмісту профілю
    if (isContentUnavailable) {
      const unavailableMessage = tr(
        "content-unavailable",
        "Цей вміст наразі недоступний."
      );

      videosGrid.appendChild(
        createUnavailableNotice(unavailableMessage)
      );

      postsGrid.appendChild(
        createUnavailableNotice(unavailableMessage)
      );

      archiveTbody.appendChild(
        el(
          "tr",
          null,
          el("td", {
            colspan: "3",
            text: unavailableMessage
          })
        )
      );

      repostsGrid.appendChild(
        createUnavailableNotice(unavailableMessage)
      );

    } else if (isPrivate) {
      // Приватний профіль

    } else {
      // Відео
      const videosRef = global.db
        .ref("videos")
        .orderByChild("authorUid")
        .equalTo(uid);

      activeProfileRefs.push(videosRef);

      videosRef.on(
        "value",
        (snap) => {
          if (requestId !== profileRequestId) return;

          clear(videosGrid);

          const items = [];

          snap.forEach((child) => {
            const video = child.val();

            if (video && (!video.private || isOwnProfile)) {
              items.push({
                key: child.key,
                ...video
              });
            }
          });

          statVideos.update(items.length);

          if (!items.length) {
            videosGrid.appendChild(
              global.VVComponents.createEmptyNotice(
                tr(
                  "profile-no-videos",
                  "У користувача ще немає відео."
                ),
                "profile-no-videos"
              )
            );

            return;
          }

          items.reverse().forEach((video) => {
            videosGrid.appendChild(
              global.VVComponents.createVideoCard(
                video.key,
                video,
                {
                  onOpen: (key, vid) =>
                    global.VVViews.openVideo(key, vid),

                  onAuthorClick: (authorUid) =>
                    openProfile(authorUid)
                }
              )
            );
          });
        },
        (error) => {
          console.error(
            "Помилка завантаження відео профілю:",
            error
          );
        }
      );

      // Дописи
      const postsRef = global.db
        .ref("photos")
        .orderByChild("authorUid")
        .equalTo(uid);

      activeProfileRefs.push(postsRef);

      postsRef.on(
        "value",
        (snap) => {
          if (requestId !== profileRequestId) return;

          clear(postsGrid);

          const items = [];

          snap.forEach((child) => {
            const post = child.val();

            if (post) {
              items.push({
                key: child.key,
                ...post
              });
            }
          });

          statPosts.update(items.length);

          if (!items.length) {
            postsGrid.appendChild(
              global.VVComponents.createEmptyNotice(
                tr("profile-no-posts", "Дописів ще немає."),
                "profile-no-posts"
              )
            );

            return;
          }

          items.reverse().forEach((post) => {
            postsGrid.appendChild(
              global.VVComponents.createPhotoCard(
                post.key,
                post,
                {
                  isOwner: isOwnProfile,

                  onDelete: async (photoKey) => {
                    try {
                      await global.db
                        .ref(`photos/${photoKey}`)
                        .remove();

                      global.VV.showToast(
                        tr("post-deleted", "Допис видалено"),
                        "success"
                      );

                    } catch (error) {
                      console.error(error);

                      global.VV.showToast(
                        tr(
                          "post-delete-error",
                          "Не вдалося видалити допис"
                        ),
                        "error"
                      );
                    }
                  }
                }
              )
            );
          });
        },
        (error) => {
          console.error(
            "Помилка завантаження дописів:",
            error
          );
        }
      );

      // Архіви
      const archiveRef = global.db.ref(
        `users/${uid}/archive`
      );

      activeProfileRefs.push(archiveRef);

      archiveRef.on(
        "value",
        (snap) => {
          if (requestId !== profileRequestId) return;

          clear(archiveTbody);

          const items = [];

          snap.forEach((child) => {
            items.push({
              id: child.key,
              ...child.val()
            });
          });

          if (!items.length) {
            archiveTbody.appendChild(
              el(
                "tr",
                null,
                el("td", {
                  colspan: "3",
                  style: {
                    color: "var(--text-secondary)"
                  },
                  dataset: {
                    i18n: "profile-no-archive"
                  },
                  text: tr(
                    "profile-no-archive",
                    "Архіви відсутні"
                  )
                })
              )
            );

            return;
          }

          items.reverse().forEach((archive) => {
            archiveTbody.appendChild(
              global.VVComponents.createArchiveRow(
                archive,
                {
                  canDelete: isOwnProfile,

                  onDelete: (id) =>
                    global.db
                      .ref(`users/${uid}/archive/${id}`)
                      .remove()
                      .catch((error) => {
                        console.error(
                          "Помилка видалення архіву:",
                          error
                        );
                      })
                }
              )
            );
          });
        },
        (error) => {
          console.error(
            "Помилка завантаження архівів:",
            error
          );
        }
      );

      // Репости
      const repostsRef = global.db.ref(`reposts/${uid}`);

      activeProfileRefs.push(repostsRef);

      repostsRef.on(
        "value",
        (snap) => {
          if (requestId !== profileRequestId) return;

          clear(repostsGrid);

          const items = [];

          snap.forEach((child) => {
            items.push({
              id: child.key,
              ...child.val()
            });
          });

          if (!items.length) {
            repostsGrid.appendChild(
              global.VVComponents.createEmptyNotice(
                tr(
                  "profile-no-reposts",
                  "Репостів ще немає."
                ),
                "profile-no-reposts"
              )
            );

            return;
          }

          items.reverse().forEach((repost) => {
            repostsGrid.appendChild(
              global.VVComponents.createVideoCard(
                repost.videoKey,
                {
                  title: repost.title || "Відео",
                  thumbnail: repost.thumbnail,
                  author: displayName,
                  authorUid: uid,
                  views: 0
                },
                {
                  onOpen: (targetKey) =>
                    global.VVViews.openVideo(targetKey)
                }
              )
            );
          });
        },
        (error) => {
          console.error(
            "Помилка завантаження репостів:",
            error
          );
        }
      );
    }

    // Картка профілю
    const sidebarCard = el(
      "div",
      { className: "profile-nt-card" },
      bannerEl,
      el(
        "div",
        { className: "profile-nt-body" },
        profAvatarEl,

        (() => {
          const profileNameHeading = el(
            "h1",
            {
              className: "profile-name-row",
              style: { margin: "0" }
            },
            el("span", {
              text: displayName
            }),

            !isContentUnavailable && profile.verifiedBadge
              ? global.VVComponents.createVerifiedBadge(
                  profile.verifiedBadge
                )
              : null
          );

          container.__vvProfileNameHeading =
            profileNameHeading;

          return el(
            "div",
            { className: "profile-nt-identity" },
            profileNameHeading,

            !isContentUnavailable && supername
              ? el("div", {
                  className: "profile-username",
                  text: supername
                })
              : null,

            !isContentUnavailable &&
            profile.privateProfile === true
              ? el(
                  "span",
                  { className: "profile-private-badge" },
                  icon("lock"),
                  el("span", {
                    dataset: {
                      i18n: "profile-private-badge"
                    },
                    text: tr(
                      "profile-private-badge",
                      "Приватний профіль"
                    )
                  })
                )
              : null
          );
        })(),

        el(
          "div",
          { className: "profile-nt-stats" },
          statVideos.blockEl,
          statPosts.blockEl,
          statSubs.blockEl
        ),

        el(
          "div",
          { className: "profile-nt-actions" },
          editProfileBtn,
          subscribeBtn,
          blockBtn,
          shareProfileBtn
        ),

        bioText
          ? el("div", {
              className: "profile-nt-bio",
              text: bioText
            })
          : null
      )
    );

    const asideColumn = el(
      "aside",
      { className: "profile-nt-aside" },
      sidebarCard
    );

    // Основна частина профілю
    const mainColumn = el(
      "div",
      { className: "profile-nt-main" },

      isContentUnavailable
        ? el(
            "div",
            { className: "private-notice-card" },
            icon("lock", 36),
            el("h3", {
              style: { margin: "8px 0 6px" },
              text: tr(
                "content-unavailable",
                "Цей вміст наразі недоступний."
              )
            })
          )

        : isPrivate
          ? el(
              "div",
              { className: "private-notice-card" },
              icon("lock", 36),
              el("h3", {
                style: { margin: "8px 0 6px" },
                dataset: {
                  i18n: "profile-private-title"
                },
                text: tr(
                  "profile-private-title",
                  "Цей профіль приватний"
                )
              }),
              el("p", {
                style: { margin: "0" },
                dataset: {
                  i18n: "profile-private-desc"
                },
                text: tr(
                  "profile-private-desc",
                  "Автор обмежив перегляд свого контенту."
                )
              })
            )

          : el(
              "div",
              {
                style: {
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px"
                }
              },
              el(
                "div",
                { className: "profile-nt-main-head" },
                mainTitleEl,
                el(
                  "div",
                  { className: "profile-tabs" },
                  tabButtons.videos,
                  tabButtons.posts,
                  tabButtons.archive,
                  tabButtons.reposts
                )
              ),
              tabSecVideos,
              tabSecPosts,
              tabSecArchive,
              tabSecReposts
            )
    );

    // Відображення профілю
    if (requestId !== profileRequestId) return;

    clear(container);

    container.appendChild(
      el(
        "div",
        null,
        el(
          "div",
          { className: "profile-top-bar" },
          el(
            "button",
            {
              type: "button",
              className: "btn",
              onClick: () =>
                global.VVRouter.navigate("home")
            },
            icon("arrow_back"),
            el("span", {
              dataset: { i18n: "back-to-feed" },
              text: tr("back-to-feed", "Назад до стрічки")
            })
          )
        ),
        el(
          "div",
          { className: "profile-nt-layout" },
          asideColumn,
          mainColumn
        )
      )
    );

    // Динамічний заголовок
    const profileNameHeading =
      container.__vvProfileNameHeading;

    if (profileNameHeading) {
      global.VVDynamicHeader?.set({
        type: "profile",
        title: displayName,
        targetEl: profileNameHeading,

        avatarUrl: isUnavailable
          ? ""
          : global.VV.resolveAvatarUrl?.(
              profile.avatarId || profile.avatar
            ) || profile.avatar || "",

        avatarColor: isUnavailable
          ? ""
          : global.VV.sanitizeSolidColor?.(
              profile.color,
              displayName
            ) || profile.color || ""
      });
    }
  }

  global.VVBus?.on("router:change", ({ view }) => {
    if (view !== "profile") {
      profileRequestId++;
      detachProfileRefs();
    }
  });

  global.VVViews = global.VVViews || {};

  global.VVViews.openProfile = openProfile;
  global.openPublicProfile = openProfile;

})(window);
