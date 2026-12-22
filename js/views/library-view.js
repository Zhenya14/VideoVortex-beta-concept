(function (global) {
  'use strict';

  const { el, clear } = global.VV;

  let activeLibraryRefs = [];
  const SUMMARY_YEAR = 2026;

  function tr(key, fallback, params) {
    const translated = global.t?.(key, params);
    return translated && translated !== key ? translated : fallback;
  }

  function countPublicationsForYear(snapshot, uid) {
    let count = 0;

    snapshot.forEach((child) => {
      const item = child.val() || {};
      const publishDate = new Date(item.publishDate);
      if (
        item.authorUid === uid &&
        !Number.isNaN(publishDate.getTime()) &&
        publishDate.getUTCFullYear() === SUMMARY_YEAR
      ) {
        count += 1;
      }
    });

    return count;
  }

  function getYearSummary(historySnapshot, commentSnapshot, postSnapshot, videoSnapshot, uid) {
    let watchedVideoCount = 0;
    const creatorCounts = new Map();

    historySnapshot.forEach((child) => {
      const item = child.val() || {};
      const playedAt = new Date(item.lastPlayed);
      if (Number.isNaN(playedAt.getTime()) || playedAt.getUTCFullYear() !== SUMMARY_YEAR) return;

      watchedVideoCount += 1;
      const creator = String(item.author || "").trim();
      if (creator) creatorCounts.set(creator, (creatorCounts.get(creator) || 0) + 1);
    });

    const topCreator = [...creatorCounts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    )[0];

    return {
      watchedVideoCount,
      publishedCommentCount: countPublicationsForYear(commentSnapshot, uid),
      publishedPostCount: countPublicationsForYear(postSnapshot, uid),
      publishedVideoCount: countPublicationsForYear(videoSnapshot, uid),
      creatorCount: creatorCounts.size,
      topCreator: topCreator ? { name: topCreator[0], videoCount: topCreator[1] } : null
    };
  }

  function createYearSummaryStat(value, label) {
    return el(
      "div",
      { className: "year-summary-stat" },
      el("strong", { className: "year-summary-stat-value", text: String(value) }),
      el("span", { className: "year-summary-stat-label", text: label })
    );
  }

  function renderYearSummary(results, summary) {
    clear(results);
    const hasActivity = [
      summary.watchedVideoCount,
      summary.publishedCommentCount,
      summary.publishedPostCount,
      summary.publishedVideoCount
    ].some((count) => count > 0);

    if (!hasActivity) {
      results.appendChild(
        el("p", {
          className: "year-summary-empty",
          text: tr("year-summary-empty", "Поки немає активності або публікацій за 2026 рік.")
        })
      );
      results.classList.remove("hidden");
      return;
    }

    const stats = el(
      "div",
      { className: "year-summary-stats" },
      createYearSummaryStat(
        summary.watchedVideoCount,
        tr("year-summary-videos", "Унікальних переглянутих відео")
      ),
      createYearSummaryStat(
        summary.publishedCommentCount,
        tr("year-summary-comments", "Опублікованих коментарів")
      ),
      createYearSummaryStat(
        summary.publishedPostCount,
        tr("year-summary-posts", "Опублікованих дописів")
      ),
      createYearSummaryStat(
        summary.publishedVideoCount,
        tr("year-summary-published-videos", "Опублікованих відео")
      ),
      createYearSummaryStat(summary.creatorCount, tr("year-summary-creators", "Авторів"))
    );
    results.appendChild(stats);

    if (summary.topCreator) {
      results.appendChild(
        el("p", {
          className: "year-summary-top-creator",
          text: tr(
            "year-summary-top-creator",
            "Найбільше різних відео від автора: {author} ({count})",
            { author: summary.topCreator.name, count: summary.topCreator.videoCount }
          )
        })
      );
    }

    results.appendChild(
      el("p", {
        className: "year-summary-note",
        text: tr(
          "year-summary-note",
          "Переглянуті відео враховуються як унікальні за останньою датою в історії; публікації — за датою створення."
        )
      })
    );
    results.classList.remove("hidden");
  }

  function detachLibraryRefs() {
    activeLibraryRefs.forEach((ref) => {
      try {
        ref.off();
      } catch (e) {}
    });
    activeLibraryRefs = [];
  }

  function loadUserLibrary(uid) {
    detachLibraryRefs();
    if (!uid || !global.db) return;
    
    const historyRow = document.getElementById("history-list");
    if (historyRow) {
      const historyRef = global.db.ref(`users/${uid}/history`).limitToLast(20);
      activeLibraryRefs.push(historyRef);
      historyRef.on(
        "value",
        (snap) => {
          clear(historyRow);
          const items = [];
          snap.forEach((c) => {
            const history = c.val();
            items.push({ key: c.key, ...history });
          });
          if (!items.length) {
            historyRow.appendChild(
              global.VVComponents.createEmptyNotice("Історія переглядів порожня")
            );
            return;
          }
          items.reverse().forEach((item) => {
            historyRow.appendChild(
              global.VVComponents.createMiniVideoCard(item, () =>
                global.VVViews.openVideo(item.key)
              )
            );
          });
        },
        () => {}
      );
    }

    const savedRow = document.getElementById("saved-videos-list");
    if (savedRow) {
      const savedRef = global.db.ref(`saveVideos/${uid}`);
      activeLibraryRefs.push(savedRef);
      savedRef.on(
        "value",
        (snap) => {
          clear(savedRow);
          const items = [];
          snap.forEach((c) => {
            const savedVideos = c.val();
            items.push({ pushKey: c.key, ...savedVideos });
        });
          if (!items.length) {
            savedRow.appendChild(
              global.VVComponents.createEmptyNotice("Немає збережених відео")
            );
            return;
          }
          items.reverse().forEach((item) => {
            savedRow.appendChild(
              global.VVComponents.createMiniVideoCard(item, () =>
                global.VVViews.openVideo(item.videoKey)
              )
            );
          });
        },
        () => {}
      );
    }

    const repostsRow = document.getElementById("my-reposts-list");
    if (repostsRow) {
      const repostsRef = global.db.ref(`reposts/${uid}`);
      activeLibraryRefs.push(repostsRef);
      repostsRef.on(
        "value",
        (snap) => {
          clear(repostsRow);
          const items = [];
          snap.forEach((c) => {
            const reposts = c.val();
            items.push({ pushKey: c.key, ...reposts });
        });
          if (!items.length) {
            repostsRow.appendChild(
              global.VVComponents.createEmptyNotice("Репостів поки немає")
            );
            return;
          }
          items.reverse().forEach((item) => {
            repostsRow.appendChild(
              global.VVComponents.createMiniVideoCard(item, () =>
                global.VVViews.openVideo(item.videoKey)
              )
            );
          });
        },
        () => {}
      );
    }

    const archiveBody = document.getElementById("archive-table-body");
    if (archiveBody) {
      const archiveRef = global.db.ref(`users/${uid}/archive`);
      activeLibraryRefs.push(archiveRef);
      archiveRef.on(
        "value",
        (snap) => {
          clear(archiveBody);
          const items = [];
          snap.forEach((c) => {
            const archives = c.val();
            items.push({ id: c.key, ...archives });
        });
          if (!items.length) {
            archiveBody.appendChild(
              el(
                "tr",
                null,
                el("td", {
                  colspan: "3",
                  style: { color: "var(--text-muted)" },
                  text: "Немає завантажених ZIP-архівів"
                })
              )
            );
            return;
          }
          items.reverse().forEach((arch) => {
            archiveBody.appendChild(
              global.VVComponents.createArchiveRow(arch, {
                canDelete: true,
                onDelete: (id) => {
                  global.db
                    .ref(`users/${uid}/archive/${id}`)
                    .remove()
                    .then(() => global.VV.showToast("Архів видалено", "info"))
                    .catch(() => global.VV.showToast("Не вдалося видалити архів", "error"));
                }
              })
            );
          });
        },
        () => {}
      );
    }

    const notifList = document.getElementById("notifications-list");
    const notifCount = document.getElementById("notif-count");
    if (notifList) {
      const notifRef = global.db.ref(`notifications/${uid}`).limitToLast(30);
      activeLibraryRefs.push(notifRef);
      notifRef.on(
        "value",
        (snap) => {
          clear(notifList);
          let unread = 0;
          const items = [];
          snap.forEach((c) => {
            const val = c.val();
            if (!val.read) unread++;
            items.push({ id: c.key, ...val });
          });
          if (notifCount) {
            notifCount.textContent = String(unread);
            notifCount.classList.toggle("hidden", unread === 0);
          }
          if (!items.length) {
            notifList.appendChild(global.VVComponents.createEmptyNotice("Сповіщень немає"));
            return;
          }
          items.reverse().forEach((n) => {
            notifList.appendChild(
              global.VVComponents.createNotificationItem(n, {
                onOpen: (notif) => {
                  global.db
                    .ref(`notifications/${uid}/${notif.id}/read`)
                    .set(true)
                    .catch(() => {});
                  if (notif.videoKey) global.VVViews.openVideo(notif.videoKey);
                },
                onDelete: (id) =>
                  global.db.ref(`notifications/${uid}/${id}`).remove().catch(() => {})
              })
            );
          });
        },
        () => {}
      );
    }
  }

  function initLibraryView() {
    document.getElementById("open-year-summary-btn")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      const currentUser = global.VVState?.currentUser;
      const results = document.getElementById("year-summary-results");
      if (!currentUser || !global.db || !results) return;

      button.disabled = true;
      try {
        const [historySnapshot, commentSnapshot, postSnapshot, videoSnapshot] = await Promise.all([
          global.db.ref(`users/${currentUser.uid}/history`).once("value"),
          global.db.ref("comments").orderByChild("authorUid").equalTo(currentUser.uid).once("value"),
          global.db.ref("photos").orderByChild("authorUid").equalTo(currentUser.uid).once("value"),
          global.db.ref("videos").orderByChild("authorUid").equalTo(currentUser.uid).once("value")
        ]);
        renderYearSummary(
          results,
          getYearSummary(historySnapshot, commentSnapshot, postSnapshot, videoSnapshot, currentUser.uid)
        );
      } catch (error) {
        console.error("Не вдалося завантажити підсумок року:", error);
        global.VV.showToast(tr("year-summary-error", "Не вдалося завантажити підсумок року."), "error");
      } finally {
        button.disabled = false;
      }
    });

    document.getElementById("clear-history-btn")?.addEventListener("click", async () => {
      const currentUser = global.VVState?.currentUser;
      if (!currentUser) return;
      try {
        await global.db.ref(`users/${currentUser.uid}/history`).remove();
        global.VV.showToast("Історію переглядів очищено", "info");
      } catch (err) {
        global.VV.showToast("Не вдалося очистити історію", "error");
      }
    });

    document.getElementById("open-my-public-profile-btn")?.addEventListener("click", () => {
      const currentUser = global.VVState?.currentUser;
      if (currentUser) global.VVViews.openProfile(currentUser.uid);
    });

    document.getElementById("logout-btn")?.addEventListener("click", async () => {
      if (!global.auth) return;
      await global.auth.signOut();
      global.VV.showToast("Ви вийшли з акаунту", "info");
      global.VVRouter.navigate("auth");
    });
  }

  global.VVViews = global.VVViews || {};
  global.VVViews.loadUserLibrary = loadUserLibrary;
  global.VVViews.initLibraryView = initLibraryView;
})(window);
