
(function (global) {
  'use strict';

  const { el, icon, applyAvatarElement, formatDate } = global.VV;

  function createCommentItem(commentData, options = {}) {
    const authorName = String(
      commentData.commentAuthor ||
      commentData.author ||
      ""
    ).trim();

    const isDeletedAccount =
      authorName === "Видалений акаунт" ||
      (
        !authorName &&
        !commentData.authorUid &&
        !commentData.email
      );

    const author = global.VV.resolveUserDisplay(
      commentData.authorUid,
      {
        name: isDeletedAccount
          ? "Видалений акаунт"
          : authorName || "Користувач",

        avatarUrl: isDeletedAccount
          ? null
          : commentData.authorAvatar,

        color: commentData.authorColor
      }
    );

    const avatarEl = el("div", {
      className: isDeletedAccount
        ? "author-avatar deleted-account-avatar"
        : "author-avatar"
    });

    if (isDeletedAccount) {
      avatarEl.textContent = "👻";
    } else {
      applyAvatarElement(avatarEl, {
        avatarUrl: author.avatarUrl,
        avatarId: author.avatarId,
        name: author.name,
        color: author.color
      });
    }

    const authorWrap = el(
      "div",
      {
        className: "comment-author-wrap",
        dataset: {
          uid: isDeletedAccount
            ? ""
            : commentData.authorUid || ""
        },
        onClick: () => {
          if (
            !isDeletedAccount &&
            commentData.authorUid &&
            typeof options.onAuthorClick === "function"
          ) {
            options.onAuthorClick(commentData.authorUid);
          }
        }
      },
      avatarEl,
      el("span", {
        text: author.name
      }),
      commentData.isPrivate
        ? el(
            "span",
            { className: "badge private" },
            icon("lock", 12),
            "Приватний"
          )
        : null,
      el("span", {
        style: {
          fontSize: "11px",
          color: "var(--text-muted)",
          fontWeight: "400"
        },
        text: formatDate(commentData.publishDate)
      })
    );

    const deleteBtn = options.canDelete
      ? el(
          "button",
          {
            type: "button",
            className: "btn btn-icon btn-danger",
            style: {
              width: "28px",
              height: "28px"
            },
            onClick: () => {
              if (typeof options.onDelete === "function") {
                options.onDelete(commentData.key);
              }
            }
          },
          icon("delete", 16)
        )
      : null;

    const displayText = String(
      options.displayText !== undefined
        ? options.displayText
        : commentData.comment || ""
    );

    const commentBody = el("div", {
      className: "comment-body",
      text: displayText
    });

    const speakBtn = el(
      "button",
      {
        type: "button",
        className: "action-chip comment-tts-btn",
        style: {
          marginTop: "8px",
          fontSize: "13px"
        },
        "aria-label": "Озвучити коментар",
        onClick: () => {
          if (!("speechSynthesis" in global)) {
            global.VV.showToast(
              "Озвучення не підтримується браузером",
              "error"
            );
            return;
          }

          if (!displayText.trim()) return;

          global.speechSynthesis.cancel();

          const utterance =
            new global.SpeechSynthesisUtterance(displayText);

          utterance.lang = "uk-UA";

          global.speechSynthesis.speak(utterance);
        }
      },
      icon("record_voice_over"),
      el("span", {
        text: "Озвучити"
      })
    );

    return el(
      "div",
      { className: "comment-item" },
      el(
        "div",
        { className: "comment-header" },
        authorWrap,
        deleteBtn
      ),
      commentBody,
      speakBtn
    );
  }

  global.VVComponents = global.VVComponents || {};
  global.VVComponents.createCommentItem = createCommentItem;
})(window);
