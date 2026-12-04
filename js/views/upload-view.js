
(function (global) {
  'use strict';

  // ==========================================
  // AI: ГЕНЕРАЦІЯ ОПИСУ ВІДЕО
  // ==========================================

  async function generateVideoDescription(button) {
    const titleInput = document.getElementById("video-title-input");
    const descInput = document.getElementById("video-desc-input");

    const title = titleInput?.value.trim();

    if (!title) {
      global.VVFeedback.notify({
        scope: "upload-video",
        type: "error",
        message: "Спочатку введіть назву відео!",
        fields: ["#video-title-input"]
      });
      return;
    }

    if (!descInput) return;

    const originalHTML = button.innerHTML;

    try {
      button.disabled = true;

      global.VVFeedback.notify({
        scope: "upload-video",
        type: "loading",
        message: "ШІ генерує опис відео...",
        dismissible: false,
        autoHideMs: 0
      });

      button.innerHTML = "⏳ Генерується...";

      const response = await fetch(
        "https://us-central1-videovortex-235cd.cloudfunctions.net/generateDescription",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            text: title,
            language: "uk"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Помилка сервера");
      }

      if (!data?.result) {
        throw new Error("ШІ не повернув опис");
      }

      descInput.value = data.result;

      descInput.dispatchEvent(
        new Event("input", { bubbles: true })
      );

      global.VVFeedback.notify({
        scope: "upload-video",
        type: "success",
        message: "Опис успішно згенеровано!"
      });

    } catch (error) {
      console.error("VideoVortex AI:", error);

      global.VVFeedback.notify({
        scope: "upload-video",
        type: "error",
        message: "Помилка генерації: " + error.message
      });

    } finally {
      button.disabled = false;
      button.innerHTML = originalHTML;
    }
  }


  // ==========================================
  // ДОПОМІЖНІ ФУНКЦІЇ
  // ==========================================

  function getAuthorName(user, userData, channelChoice = "main") {
    const secondChannel =
      channelChoice === "second" &&
      userData?.channels?.second?.name;

    return secondChannel
      ? userData.channels.second.name
      : userData?.name ||
        user?.email?.split("@")[0] ||
        "Користувач";
  }

  function getAuthorAvatar(userData) {
    return global.VV.resolveAvatarUrl(
      userData?.avatar || userData?.avatarId
    );
  }

  function getAuthorColor(userData, authorName) {
    return global.VV.sanitizeSolidColor(
      userData?.color,
      authorName
    );
  }

  function getCurrentUser() {
    const user = global.VVState?.currentUser;
    const userData = global.VVState?.currentUserData;

    if (!user) {
      throw new Error("Користувач не авторизований");
    }

    return { user, userData };
  }

  function getBanduraExtra(toggle) {
    if (!toggle?.checked) return null;

    return {
      instrument:
        document.getElementById("bandura-instrument")?.value.trim() || "",
      tempo:
        document.getElementById("bandura-tempo")?.value.trim() || ""
    };
  }

  function getAutoDelete() {
    return Boolean(
      document.getElementById("video-autodelete-check")?.checked
    );
  }

  function getVideoOptions() {
    return {
      private: Boolean(
        document.getElementById("video-private-check")?.checked
      ),

      nsfw: Boolean(
        document.getElementById("video-nsfw-check")?.checked
      ),

      domainRestrict: Boolean(
        document.getElementById("video-domain-check")?.checked
      ),

      disabledComments: Boolean(
        document.getElementById("video-nocomments-check")?.checked
      )
    };
  }

  function cleanupStorage(refs) {
    return Promise.all(
      refs.filter(Boolean).map(ref =>
        ref.delete().catch(error => {
          console.warn("Storage cleanup:", error);
        })
      )
    );
  }


  // ==========================================
  // ІНІЦІАЛІЗАЦІЯ UPLOAD VIEW
  // ==========================================

  function initUploadView() {

    // ----------------------------------------
    // AI: ОБРОБНИК КНОПКИ
    // ----------------------------------------

    const uploadView = document.getElementById("upload-view");

    if (
      uploadView &&
      !uploadView.dataset.descriptionHandler
    ) {
      uploadView.dataset.descriptionHandler = "true";

      uploadView.addEventListener("click", e => {
        const button = e.target.closest(".generate-description");

        if (!button || !uploadView.contains(button)) return;

        e.preventDefault();
        generateVideoDescription(button);
      });
    }


    // ----------------------------------------
    // BANDURA TOGGLE
    // ----------------------------------------

    const banduraToggle = document.getElementById(
      "video-bandura-toggle"
    );

    const banduraFields = document.getElementById(
      "bandura-fields-box"
    );

    if (
      banduraToggle &&
      banduraFields &&
      !banduraToggle.dataset.handler
    ) {
      banduraToggle.dataset.handler = "true";

      banduraToggle.addEventListener("change", () => {
        banduraFields.classList.toggle(
          "hidden",
          !banduraToggle.checked
        );
      });
    }


    // ==========================================
    // VIDEO UPLOAD
    // ==========================================

    const videoForm = document.getElementById(
      "video-upload-form"
    );

    if (
      videoForm &&
      !videoForm.dataset.uploadHandler
    ) {
      videoForm.dataset.uploadHandler = "true";

      videoForm.addEventListener("submit", async e => {
        e.preventDefault();

        if (!global.VVState.canUserPost()) return;

        let currentUser;
        let currentUserData;

        try {
          const current = getCurrentUser();
          currentUser = current.user;
          currentUserData = current.userData;
        } catch (error) {
          global.VV.showToast(error.message, "error");
          return;
        }

        const title = document.getElementById(
          "video-title-input"
        )?.value.trim();

        const desc =
          document.getElementById("video-desc-input")?.value.trim() || "";

        const videoFile = document.getElementById(
          "video-file-input"
        )?.files[0];

        const thumbFile = document.getElementById(
          "thumb-file-input"
        )?.files[0];

        const channelChoice =
          document.getElementById("upload-channel-select")?.value ||
          "main";

        if (!title || !videoFile) {
          global.VVFeedback.notify({
            scope: "upload-video",
            type: "error",
            message: "Виберіть відео та введіть назву",
            fields: [
              !title ? "#video-title-input" : null,
              !videoFile ? "#video-file-input" : null
            ].filter(Boolean)
          });

          return;
        }

        const submitBtn = videoForm.querySelector(
          'button[type="submit"]'
        );

        if (submitBtn) submitBtn.disabled = true;

        global.VVFeedback.notify({
          scope: "upload-video",
          type: "loading",
          message: "Завантаження відео розпочато...",
          dismissible: false,
          autoHideMs: 0
        });

        const uploadedRefs = [];

        let videoRef = null;
        let videoSaved = false;

        try {
          const ts = Date.now();

          // Завантаження відео в Storage
          const videoStorageRef = global.storage.ref(
            `videos/${currentUser.uid}_${ts}_${videoFile.name}`
          );

          uploadedRefs.push(videoStorageRef);

          await videoStorageRef.put(videoFile);

          const videoUrl = await videoStorageRef.getDownloadURL();

          // Обкладинка необов'язкова
          let thumbUrl = "";

          if (thumbFile) {
            const thumbStorageRef = global.storage.ref(
              `thumbnails/${currentUser.uid}_${ts}_${thumbFile.name}`
            );

            uploadedRefs.push(thumbStorageRef);

            await thumbStorageRef.put(thumbFile);

            thumbUrl = await thumbStorageRef.getDownloadURL();
          }

          const authorName = getAuthorName(
            currentUser,
            currentUserData,
            channelChoice
          );

          const autoDelete24h = getAutoDelete();

          const banduraExtra = getBanduraExtra(banduraToggle);

          const createdAt = Date.now();

          const videoData = {
            title,
            description: desc,

            url: videoUrl,
            thumbnail: thumbUrl,

            author: authorName,
            authorUid: currentUser.uid,

            authorAvatar: getAuthorAvatar(currentUserData),
            authorColor: getAuthorColor(
              currentUserData,
              authorName
            ),

            email: currentUser.email || "",

            views: 0,
            boostCount: 0,

            ...getVideoOptions(),

            autoDelete24h,

            expiresAt: autoDelete24h
              ? createdAt + 86400000
              : null,

            banduraExtra,

            createdAt,
            publishDate: new Date(createdAt).toISOString()
          };

          // Генеруємо ID тільки один раз
          videoRef = global.db.ref("videos").push();

          const videoKey = videoRef.key;

          // Зберігаємо оригінальне відео
          await videoRef.set(videoData);

          videoSaved = true;

          // Зберігаємо копію у стрічці з тим самим ID
          await global.db
            .ref(`feed/videos/${videoKey}`)
            .set({
              ...videoData,
              contentType: "video"
            });

          console.log("VideoVortex VideoKey:", videoKey);

          videoForm.reset();

          banduraFields?.classList.add("hidden");

          global.VVFeedback.clear("upload-video");

          global.VV.showToast(
            "Відео успішно опубліковано!",
            "success"
          );

          global.VVRouter.navigate("home");

        } catch (error) {
          console.error("Video upload error:", error);

          // Якщо стрічка не створилася,
          // прибираємо вже створений оригінал
          if (videoSaved && videoRef) {
            await videoRef.remove().catch(console.error);
          }

          await cleanupStorage(uploadedRefs);

          global.VVFeedback.notify({
            scope: "upload-video",
            type: "error",
            message: "Помилка завантаження: " + error.message
          });

        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }


    // ==========================================
    // PHOTO POST UPLOAD
    // ==========================================

    const photoForm = document.getElementById(
      "photo-upload-form"
    );

    if (
      photoForm &&
      !photoForm.dataset.uploadHandler
    ) {
      photoForm.dataset.uploadHandler = "true";

      photoForm.addEventListener("submit", async e => {
        e.preventDefault();

        if (!global.VVState.canUserPost()) return;

        let currentUser;
        let currentUserData;

        try {
          const current = getCurrentUser();
          currentUser = current.user;
          currentUserData = current.userData;
        } catch (error) {
          global.VV.showToast(error.message, "error");
          return;
        }

        const title = document.getElementById(
          "photo-title-input"
        )?.value.trim();

        const desc =
          document.getElementById("photo-desc-input")?.value.trim() || "";

        const files = document.getElementById(
          "photo-files-input"
        )?.files;

        if (!title || !files || !files.length) {
          global.VVFeedback.notify({
            scope: "upload-photo",
            type: "error",
            message: "Додайте заголовок та хоча б одне фото",
            fields: [
              !title ? "#photo-title-input" : null,
              !files || !files.length
                ? "#photo-files-input"
                : null
            ].filter(Boolean)
          });

          return;
        }

        const submitBtn = photoForm.querySelector(
          'button[type="submit"]'
        );

        if (submitBtn) submitBtn.disabled = true;

        global.VVFeedback.notify({
          scope: "upload-photo",
          type: "loading",
          message: "Публікація фото-допису...",
          dismissible: false,
          autoHideMs: 0
        });

        const uploadedRefs = [];

        let photoRef = null;
        let photoSaved = false;

        try {
          const urls = [];
          const ts = Date.now();

          // Завантажуємо максимум 10 фотографій
          for (let i = 0; i < Math.min(files.length, 10); i++) {
            const file = files[i];

            const storageRef = global.storage.ref(
              `photos/${currentUser.uid}_${ts}_${i}_${file.name}`
            );

            uploadedRefs.push(storageRef);

            await storageRef.put(file);

            const url = await storageRef.getDownloadURL();

            urls.push(url);
          }

          const authorName = getAuthorName(
            currentUser,
            currentUserData
          );

          const createdAt = Date.now();

          const photoData = {
            title,
            description: desc,

            images: urls,
            url: urls[0],

            author: authorName,
            authorUid: currentUser.uid,

            authorAvatar: getAuthorAvatar(currentUserData),

            authorColor: getAuthorColor(
              currentUserData,
              authorName
            ),

            email: currentUser.email || "",

            publishDate: new Date(createdAt).toISOString(),
            createdAt,

            views: 0
          };

          // Генеруємо один PhotoKey
          photoRef = global.db.ref("photos").push();

          const photoKey = photoRef.key;

          // Зберігаємо оригінальний допис
          await photoRef.set(photoData);

          photoSaved = true;

          // Запис у стрічку з тим самим ID
          await global.db
            .ref(`feed/photos/${photoKey}`)
            .set({
              ...photoData,
              contentType: "photo"
            });

          console.log("VideoVortex PhotoKey:", photoKey);

          photoForm.reset();

          global.VVFeedback.clear("upload-photo");

          global.VV.showToast(
            "Фото-допис опубліковано!",
            "success"
          );

          global.VVRouter.navigate("photos");

        } catch (error) {
          console.error("Photo upload error:", error);

          if (photoSaved && photoRef) {
            await photoRef.remove().catch(console.error);
          }

          await cleanupStorage(uploadedRefs);

          global.VVFeedback.notify({
            scope: "upload-photo",
            type: "error",
            message: "Помилка публікації: " + error.message
          });

        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }


    // ==========================================
    // ZIP ARCHIVE UPLOAD
    // ==========================================

    const archiveForm = document.getElementById(
      "archive-upload-form"
    );

    if (
      archiveForm &&
      !archiveForm.dataset.uploadHandler
    ) {
      archiveForm.dataset.uploadHandler = "true";

      archiveForm.addEventListener("submit", async e => {
        e.preventDefault();

        if (!global.VVState.canUserPost()) return;

        let currentUser;

        try {
          currentUser = getCurrentUser().user;
        } catch (error) {
          global.VV.showToast(error.message, "error");
          return;
        }

        const file = document.getElementById(
          "archive-file-input"
        )?.files[0];

        if (!file) {
          global.VVFeedback.notify({
            scope: "archive",
            type: "error",
            message: "Виберіть ZIP-файл",
            fields: ["#archive-file-input"]
          });

          return;
        }

        const submitBtn = archiveForm.querySelector(
          'button[type="submit"]'
        );

        if (submitBtn) submitBtn.disabled = true;

        global.VVFeedback.notify({
          scope: "archive",
          type: "loading",
          message: "Завантаження ZIP-архіву...",
          dismissible: false,
          autoHideMs: 0
        });

        let storageRef = null;

        try {
          storageRef = global.storage.ref(
            `archives/${currentUser.uid}/${Date.now()}_${file.name}`
          );

          await storageRef.put(file);

          const url = await storageRef.getDownloadURL();

          const pushRef = global.db.ref(
            `users/${currentUser.uid}/archive`
          ).push();

          await pushRef.set({
            id: pushRef.key,
            name: file.name,
            url,
            uid: currentUser.uid,
            createdAt: Date.now()
          });

          archiveForm.reset();

          global.VVFeedback.notify({
            scope: "archive",
            type: "success",
            message: "ZIP-архів завантажено!"
          });

        } catch (error) {
          console.error("Archive upload error:", error);

          if (storageRef) {
            await storageRef.delete().catch(console.error);
          }

          global.VVFeedback.notify({
            scope: "archive",
            type: "error",
            message: "Помилка завантаження архіву: " + error.message
          });

        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }


    // ==========================================
    // STORY UPLOAD
    // ==========================================

    const storyForm = document.getElementById(
      "story-upload-form"
    );

    if (
      storyForm &&
      !storyForm.dataset.uploadHandler
    ) {
      storyForm.dataset.uploadHandler = "true";

      storyForm.addEventListener("submit", async e => {
        e.preventDefault();

        if (!global.VVState.canUserPost()) return;

        let currentUser;
        let currentUserData;

        try {
          const current = getCurrentUser();
          currentUser = current.user;
          currentUserData = current.userData;
        } catch (error) {
          global.VV.showToast(error.message, "error");
          return;
        }

        const file = document.getElementById(
          "story-file-input"
        )?.files[0];

        const caption =
          document.getElementById("story-caption-input")?.value.trim() || "";

        if (!file) {
          global.VVFeedback.notify({
            scope: "story-upload",
            type: "error",
            message: "Виберіть фото або відео для історії",
            fields: ["#story-file-input"]
          });

          return;
        }

        const submitBtn = storyForm.querySelector(
          'button[type="submit"]'
        );

        if (submitBtn) submitBtn.disabled = true;

        global.VVFeedback.notify({
          scope: "story-upload",
          type: "loading",
          message: "Публікація історії...",
          dismissible: false,
          autoHideMs: 0
        });

        let storageRef = null;

        try {
          const createdAt = Date.now();

          const storagePath =
            `stories/${currentUser.uid}_${createdAt}_${file.name}`;

          storageRef = global.storage.ref(storagePath);

          await storageRef.put(file);

          const url = await storageRef.getDownloadURL();

          const authorName = getAuthorName(
            currentUser,
            currentUserData
          );

          const storyRef = global.db.ref("stories").push();

          await storyRef.set({
            uid: currentUser.uid,

            name: authorName,

            avatar: getAuthorAvatar(currentUserData),

            authorColor: getAuthorColor(
              currentUserData,
              authorName
            ),

            url,
            storagePath,

            description: caption,

            type: file.type.startsWith("video")
              ? "video"
              : "image",

            createdAt,
            expiresAt: createdAt + 86400000
          });

          storyForm.reset();

          global.VVFeedback.clear("story-upload");

          document.getElementById(
            "story-upload-modal"
          )?.classList.add("hidden");

          global.VV.showToast(
            "Історію додано на 24 години!",
            "success"
          );

        } catch (error) {
          console.error("Story upload error:", error);

          if (storageRef) {
            await storageRef.delete().catch(console.error);
          }

          global.VVFeedback.notify({
            scope: "story-upload",
            type: "error",
            message: "Помилка: " + error.message
          });

        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }


    // ==========================================
    // ЗАКРИТТЯ STORY MODAL
    // ==========================================

    const closeStoryButton = document.getElementById(
      "close-story-upload-modal"
    );

    if (
      closeStoryButton &&
      !closeStoryButton.dataset.handler
    ) {
      closeStoryButton.dataset.handler = "true";

      closeStoryButton.addEventListener("click", () => {
        global.VVFeedback.clear("story-upload");

        document.getElementById(
          "story-upload-modal"
        )?.classList.add("hidden");
      });
    }


    // ==========================================
    // PASTE IMAGE INTO STORY
    // ==========================================

    if (
      document.body &&
      !document.body.dataset.storyPasteHandler
    ) {
      document.body.dataset.storyPasteHandler = "true";

      document.addEventListener("paste", e => {
        const modal = document.getElementById(
          "story-upload-modal"
        );

        const storyInput = document.getElementById(
          "story-file-input"
        );

        if (
          !modal ||
          modal.classList.contains("hidden") ||
          !storyInput
        ) {
          return;
        }

        const clipboard = e.clipboardData;

        if (!clipboard) return;

        let imageFile = null;

        if (clipboard.items?.length) {
          for (const item of Array.from(clipboard.items)) {
            if (
              item.kind === "file" &&
              item.type?.startsWith("image/")
            ) {
              imageFile = item.getAsFile();

              if (imageFile) break;
            }
          }
        }

        if (!imageFile && clipboard.files?.length) {
          imageFile = Array.from(clipboard.files).find(file =>
            file.type?.startsWith("image/")
          ) || null;
        }

        if (!imageFile) return;

        e.preventDefault();

        const mimeExt = (
          imageFile.type?.split("/")[1] || "png"
        ).replace(/[^a-z0-9]/gi, "") || "png";

        const fileName = `clipboard_${Date.now()}.${mimeExt}`;

        const normalizedFile =
          typeof File === "function"
            ? new File([imageFile], fileName, {
                type: imageFile.type || `image/${mimeExt}`,
                lastModified: Date.now()
              })
            : imageFile;

        if (typeof DataTransfer !== "undefined") {
          const dt = new DataTransfer();

          dt.items.add(normalizedFile);

          storyInput.files = dt.files;

          storyInput.dispatchEvent(
            new Event("input", { bubbles: true })
          );

          storyInput.dispatchEvent(
            new Event("change", { bubbles: true })
          );

          global.VVComponents?.syncFileInput?.(storyInput);

          const addedMsg = global.t?.("story-paste-added");

          global.VV.showToast(
            addedMsg && addedMsg !== "story-paste-added"
              ? addedMsg
              : "Зображення вставлено з буфера обміну",
            "success"
          );
        }
      });
    }

  }


  // ==========================================
  // EXPORT
  // ==========================================

  global.VVViews = global.VVViews || {};

  global.VVViews.initUploadView = initUploadView;

})(window);
