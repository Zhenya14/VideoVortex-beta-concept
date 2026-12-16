(function (global) {
  'use strict';

  const { el, icon } = global.VV;
  global.VVElements = global.VVElements || {};

  function buildSwitchRow(i18nKey, labelText, inputId) {
    return el(
      "div",
      { className: "switch-row" },
      el("span", { "data-i18n": i18nKey, text: labelText }),
      el(
        "label",
        { className: "vv-switch" },
        el("input", { type: "checkbox", id: inputId }),
        el("span", { className: "vv-switch-slider" })
      )
    );
  }

  function buildSidebarButton(tabId, iconName, i18nKey, labelText, isActive) {
    return el(
      "button",
      {
        type: "button",
        className: `settings-nav-item${isActive ? " active" : ""}`,
        dataset: { settingsTab: tabId }
      },
      icon(iconName),
      el("span", { "data-i18n": i18nKey, text: labelText })
    );
  }

  function buildHelpButton(id, iconName, labelText) {
    return el(
      "button",
      {
        type: "button",
        className: "btn",
        id
      },
      icon(iconName, 16),
      el("span", { text: labelText })
    );
  }

  global.VVElements.createSettingsScreen = function () {
    return el(
      "section",
      { id: "settings-view", className: "hidden" },

      el(
        "div",
        { className: "settings-shell" },

        // Заголовок
        el(
          "div",
          { className: "settings-page-header" },

          el(
            "div",
            { className: "settings-identity" },

            el("div", {
              id: "settings-header-avatar",
              className: "avatar-circle settings-header-avatar hidden"
            }),

            el(
              "div",
              { style: { minWidth: "0" } },

              el("h2", {
                id: "settings-header-name",
                className: "settings-header-title",
                text: "Налаштування"
              }),

              el("p", {
                id: "settings-header-handle",
                className: "settings-header-sub",
                text: "Керуйте інтерфейсом, плеєром та параметрами каналу"
              })
            )
          ),

          el(
            "button",
            {
              type: "button",
              id: "settings-header-profile-btn",
              className: "btn hidden"
            },
            icon("account_circle"),
            el("span", {
              "data-i18n": "view-channel",
              text: "Переглянути канал"
            })
          )
        ),

        // Макет
        el(
          "div",
          { className: "settings-layout" },

          // Бічна панель
          el(
            "aside",
            {
              className: "settings-sidebar",
              "aria-label": "Налаштування"
            },

            el(
              "div",
              { className: "settings-sidebar-group" },

              el("div", {
                className: "settings-nav-group-label",
                "data-i18n": "settings-nav-group-app",
                text: "Застосунок"
              }),

              buildSidebarButton(
                "general",
                "tune",
                "settings-nav-general",
                "Інтерфейс і плеєр",
                true
              )
            ),

            el(
              "div",
              {
                id: "settings-account-nav",
                className: "settings-sidebar-group hidden"
              },

              el("div", {
                className: "settings-nav-divider"
              }),

              el("div", {
                className: "settings-nav-group-label",
                "data-i18n": "settings-nav-group-account",
                text: "Обліковий запис"
              }),

              buildSidebarButton(
                "profile",
                "person",
                "settings-nav-profile",
                "Профіль і канали",
                false
              ),

              buildSidebarButton(
                "blocking",
                "block",
                "settings-nav-blocking",
                "Блокування",
                false
              ),
              buildSidebarButton(
                "screenTime",
                "hourglass_bottom",
                "settings-nav-screen-time",
                "Екранний час",
                false
              ),
              buildSidebarButton(
                "account",
                "shield_person",
                "settings-nav-account",
                "Підтримка й безпека",
                false
              )
            )
          ),

          // Основна частина
          el(
            "div",
            { className: "settings-main" },

            // Загальні налаштування
            el(
              "div",
              {
                className: "settings-panel settings-panel-stack",
                dataset: { settingsPanel: "general" }
              },

              el(
                "div",
                {
                  className: "panel-card",
                  id: "settings-general-card"
                },

                el(
                  "h2",
                  {
                    className: "section-title",
                    style: { marginBottom: "18px" }
                  },
                  icon("tune"),
                  el("span", {
                    "data-i18n": "settings-interface-player",
                    text: "Налаштування інтерфейсу та плеєра"
                  })
                ),

                el(
                  "div",
                  { className: "form-grid" },

                  // Мова
                  el(
                    "div",
                    { className: "form-row" },

                    el("label", {
                      for: "settings-lang-select",
                      "data-i18n": "interface-language",
                      text: "Мова інтерфейсу"
                    }),

                    el(
                      "select",
                      { id: "settings-lang-select" },
                      el("option", {
                        value: "ua",
                        text: "Українська (UA)"
                      }),
                      el("option", {
                        value: "en",
                        text: "English (EN)"
                      }),
                      el("option", {
                        value: "de",
                        text: "Deutsch (DE)"
                      })
                    )
                  ),

                  // Висота навігації
                  el(
                    "div",
                    { className: "settings-range-card" },

                    el(
                      "div",
                      { className: "settings-range-head" },

                      el(
                        "div",
                        {},

                        el("div", {
                          className: "settings-range-title",
                          "data-i18n": "pref-nav-height",
                          text: "Розмір верхньої панелі"
                        }),

                        el("div", {
                          className: "settings-range-hint",
                          "data-i18n": "pref-nav-height-hint",
                          text: "Точне налаштування висоти та масштабу верхньої панелі"
                        })
                      ),

                      el(
                        "div",
                        { className: "settings-range-actions" },

                        el("span", {
                          id: "pref-nav-height-value",
                          className: "settings-range-badge",
                          text: "52 px"
                        }),

                        el(
                          "button",
                          {
                            type: "button",
                            id: "pref-nav-height-reset",
                            className: "btn settings-reset-btn"
                          },
                          icon("restart_alt"),
                          el("span", {
                            "data-i18n": "reset-default",
                            text: "Скинути"
                          })
                        )
                      )
                    ),

                    el(
                      "div",
                      { className: "settings-range-controls" },

                      el("span", {
                        className: "settings-range-bound",
                        text: "42"
                      }),

                      el("input", {
                        type: "range",
                        id: "pref-nav-height-range",
                        className: "vv-range-slider",
                        min: "42",
                        max: "68",
                        step: "2",
                        value: "52"
                      }),

                      el("span", {
                        className: "settings-range-bound",
                        text: "68"
                      })
                    )
                  ),

                  // Перемикачі
                  buildSwitchRow(
                    "pref-autoplay",
                    "Автовідтворення відео при відкритті",
                    "pref-autoplay-check"
                  ),

                  buildSwitchRow(
                    "pref-reduced-motion",
                    "Зменшений рух і спрощена анімація",
                    "pref-reduced-motion"
                  ),

                  buildSwitchRow(
                    "pref-liquid-glass",
                    "Liquid Glass",
                    "pref-liquid-glass-check"
                  ),

                  // Версія
                  el(
                    "div",
                    {
                      style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        flexWrap: "wrap",
                        gap: "10px",
                        paddingTop: "6px"
                      }
                    },

                    el(
                      "div",
                      {
                        style: {
                          fontSize: "12.5px",
                          color: "var(--text-muted)"
                        }
                      },

                      el("span", {
                        "data-i18n": "application-version",
                        text: "Версія додатка:"
                      }),

                      " ",

                      el("strong", {
                        id: "settings-app-version",
                        dataset: { appVersion: "true" },
                        text: global.VVUpdate?.APP_VERSION || ""
                      })
                    )
                  )
                )
              ),

              // Гостьовий режим
              el(
                "div",
                {
                  className: "panel-card",
                  id: "settings-guest-box"
                },

                el(
                  "h3",
                  {
                    className: "section-title",
                    style: { marginBottom: "8px" }
                  },
                  icon("manage_accounts"),
                  el("span", {
                    "data-i18n": "account-management",
                    text: "Керування акаунтом"
                  })
                ),

                el("p", {
                  style: {
                    fontSize: "13.5px",
                    color: "var(--text-secondary)",
                    margin: "0 0 14px"
                  },
                  "data-i18n": "settings-guest-desc",
                  text: "Увійдіть або створіть обліковий запис, щоб налаштовувати два канали, аватар, шпалери профілю, приватність і список блокувань."
                }),

                el(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-primary",
                    "data-nav": "auth"
                  },
                  icon("login"),
                  el("span", {
                    "data-i18n": "login-signup",
                    text: "Увійти / Реєстрація"
                  })
                )
              )
            ),

            // Розділи акаунта
            el(
              "div",
              {
                id: "settings-account-sections",
                className: "settings-account-sections-wrap hidden"
              },

              // Профіль
              el(
                "div",
                {
                  className: "settings-panel is-inactive",
                  dataset: { settingsPanel: "profile" }
                },

                el(
                  "div",
                  { className: "panel-card" },

                  el(
                    "h2",
                    {
                      className: "section-title",
                      style: { marginBottom: "18px" }
                    },
                    icon("manage_accounts"),
                    el("span", {
                      "data-i18n": "edit-settings-profile",
                      text: "Редагувати профіль"
                    })
                  ),

                  el("div", {
                    className: "vv-inline-feedback hidden",
                    "data-feedback-scope": "settings"
                  }),

                  el(
                    "form",
                    {
                      id: "settings-form",
                      className: "form-grid"
                    },

                    // Основний канал і нікнейм
                    el(
                      "div",
                      { className: "settings-form-two-col" },

                      el(
                        "div",
                        { className: "form-row" },

                        el("label", {
                          for: "settings-name",
                          "data-i18n": "main-channel",
                          text: "Основний канал"
                        }),

                        el("input", {
                          type: "text",
                          id: "settings-name",
                          "data-i18n-placeholder": "name-placeholder",
                          placeholder: "Ваше ім'я",
                          required: true
                        })
                      ),

                      el(
                        "div",
                        { className: "form-row" },

                        el("label", {
                          for: "settings-supername",
                          "data-i18n": "supername-label",
                          text: "Унікальний нікнейм (@supername)"
                        }),

                        el("input", {
                          type: "text",
                          id: "settings-supername",
                          placeholder: "username"
                        })
                      )
                    ),

                    // Другий канал і дата народження
                    el(
                      "div",
                      { className: "settings-form-two-col" },

                      el(
                        "div",
                        { className: "form-row" },

                        el("label", {
                          for: "settings-second-channel",
                          "data-i18n": "second-channel",
                          text: "Другий канал"
                        }),

                        el("input", {
                          type: "text",
                          id: "settings-second-channel",
                          "data-i18n-placeholder": "second-channel-ph",
                          placeholder: "Назва додаткового каналу"
                        })
                      ),

                      el(
                        "div",
                        { className: "form-row" },

                        el(
                          "label",
                          {
                            for: "settings-birthdate",
                            style: {
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px"
                            }
                          },
                          icon("lock", 15),
                          el("span", {
                            "data-i18n": "birthdate-uneditable",
                            text: "Дата народження (не можна змінити)"
                          })
                        ),

                        el("input", {
                          type: "text",
                          id: "settings-birthdate",
                          placeholder: "00.00.0000",
                          inputmode: "numeric",
                          maxlength: "10"
                        })
                      )
                    ),

                    buildSwitchRow(
                      "privacy",
                      "Приватність профілю",
                      "settings-private-profile"
                    ),

                    buildSwitchRow(
                      "anonymous-profile",
                      "Анонімний профіль",
                      "settings-anonymous-profile"
                    ),

                    // Файли профілю
                    el(
                      "div",
                      { className: "settings-form-two-col" },

                      el(
                        "div",
                        { className: "form-row" },

                        el("label", {
                          for: "settings-avatar-file",
                          "data-i18n": "avatar-file-label",
                          text: "Аватар профілю (файл зображення)"
                        }),

                        el("input", {
                          type: "file",
                          id: "settings-avatar-file",
                          accept: "image/*"
                        })
                      ),

                      el(
                        "div",
                        { className: "form-row" },

                        el("label", {
                          for: "settings-wallpaper-file",
                          "data-i18n": "edit-wallpaper-profile",
                          text: "Редагувати шпалери профілю"
                        }),

                        el("input", {
                          type: "file",
                          id: "settings-wallpaper-file",
                          accept: "image/*"
                        }),

                        el(
                          "div",
                          {
                            id: "settings-wallpaper-preview-wrap",
                            className: "settings-wallpaper-preview-wrap hidden"
                          },

                          el("div", {
                            className: "settings-wallpaper-preview-label",
                            text: "Попередній перегляд (як у профілі)"
                          }),

                          el(
                            "div",
                            { className: "settings-wallpaper-preview-card" },

                            el(
                              "div",
                              {
                                id: "settings-wallpaper-preview",
                                className: "settings-wallpaper-preview profile-preview-banner"
                              },

                              el("div", {
                                className: "profile-nt-banner-scrim"
                              })
                            ),

                            el(
                              "div",
                              { className: "settings-wallpaper-preview-body" },

                              el("div", {
                                id: "settings-wallpaper-preview-avatar",
                                className: "settings-wallpaper-preview-avatar"
                              }),

                              el(
                                "div",
                                { className: "settings-wallpaper-preview-lines" },

                                el("div", {
                                  className: "settings-wallpaper-preview-line name"
                                }),

                                el("div", {
                                  className: "settings-wallpaper-preview-line handle"
                                })
                              )
                            )
                          )
                        )
                      )
                    ),

                    // Колір профілю
                    el(
                      "div",
                      { className: "form-row" },

                      el("label", {
                        "data-i18n": "profile-color",
                        text: "Колір профілю"
                      }),

                      el("div", {
                        id: "settings-color-picker",
                        className: "color-picker-grid"
                      }),

                      el(
                        "div",
                        { style: { marginTop: "6px" } },

                        el(
                          "button",
                          {
                            type: "button",
                            id: "settings-clear-avatar-btn",
                            className: "btn hidden",
                            style: {
                              padding: "6px 12px",
                              fontSize: "12.5px"
                            }
                          },

                          icon("palette", 16),

                          el("span", {
                            "data-i18n": "reset-avatar-photo",
                            text: "Прибрати фото (кольорова іконка)"
                          })
                        )
                      )
                    ),

                    // Збереження
                    el(
                      "div",
                      {
                        style: {
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: "10px",
                          marginTop: "8px"
                        }
                      },

                      el(
                        "button",
                        {
                          type: "submit",
                          className: "btn btn-primary"
                        },
                        icon("save"),
                        el("span", {
                          "data-i18n": "save",
                          text: "Зберегти"
                        })
                      )
                    )
                  )
                )
              ),

              // Блокування
              el(
                "div",
                {
                  className: "settings-panel is-inactive",
                  dataset: { settingsPanel: "blocking" }
                },

                el(
                  "div",
                  { className: "panel-card" },

                  el(
                    "h3",
                    {
                      className: "section-title",
                      style: { marginBottom: "8px" }
                    },
                    icon("block"),
                    el("span", {
                      "data-i18n": "blocked-users",
                      text: "Заблоковані користувачі"
                    })
                  ),

                  el("p", {
                    style: {
                      fontSize: "12.5px",
                      color: "var(--text-secondary)",
                      margin: "0 0 12px"
                    },
                    "data-i18n": "information-blocked",
                    text: "Від заблокованих користувачів приховано аватар профілю, історії, відео, дописи та коментарі."
                  }),

                  el("div", {
                    id: "blocked-users-list"
                  })
                )
              ),
              // Екранний час
              el(
                "div",
                {
                  className: "settings-panel is-inactive",
                  dataset: { settingsPanel: "screenTime" }
                },
                el(
                  "div",
                  { className: "panel-card" },
                  el(
                    "h3",
                    {
                      className: "section-title",
                      style: { marginBottom: "8px" }
                    },
                    icon("hourglass_bottom"),
                    el("span", {
                      "data-i18n": "screen-time",
                      text: "Екранний час"
                    })
                  ),
                  el("p", {
                    style: {
                      fontSize: "12.5px",
                      color: "var(--text-secondary)",
                      margin: "0 0 12px"
                    },
                    "data-i18n": "screen-time-info",
                    text: "Налаштуйте щоденний ліміт користування застосунком і час сну."
                  }),
                  el(
                    "div",
                    { className: "screen-time-usage-card" },
                    el(
                      "div",
                      { className: "screen-time-usage-header" },
                      el(
                        "div",
                        {},
                        el("div", {
                          id: "screen-time-used-today-label",
                          className: "screen-time-usage-label",
                          "data-i18n": "screen-time-used-today",
                          text: "Використано сьогодні"
                        }),
                        el("div", {
                          className: "used-time",
                          text: "0 хв"
                        })
                      ),
                      el(
                        "span",
                        { className: "screen-time-usage-icon" },
                        icon("schedule")
                      )
                    ),
                    el(
                      "div",
                      {
                        className: "usage-progress",
                        role: "progressbar",
                        "aria-label": "Використаний час від денного ліміту",
                        "aria-valuemin": "0",
                        "aria-valuemax": "100",
                        "aria-valuenow": "0"
                      },
                      el("div", { className: "usage-progress-fill", id: "usage-progress-fill" })
                    ),
                    el(
                      "div",
                      { className: "screen-time-usage-footer" },
                      el("span", {
                        className: "screen-time-limit-summary",
                        "data-i18n": "screen-time-limit-not-set",
                        text: "Денний ліміт не встановлено"
                      }),
                      el("span", {
                        className: "screen-time-usage-percent",
                        text: "0%"
                      })
                    )
                  ),
                  el(
                    "div",
                    { className: "screen-time-settings-grid" },
                    el(
                      "div",
                      { className: "screen-time-setting-card" },
                      el(
                        "div",
                        { className: "screen-time-setting-heading" },
                        el(
                          "span",
                          { className: "screen-time-setting-icon" },
                          icon("timer")
                        ),
                        el(
                          "div",
                          {},
                          el("h4", {
                            className: "screen-time-card-title",
                            "data-i18n": "screen-time-daily-limit",
                            text: "Денний ліміт"
                          }),
                          el("p", {
                            className: "screen-time-card-description",
                            "data-i18n": "screen-time-daily-limit-info",
                            text: "Скільки часу можна проводити в застосунку щодня."
                          })
                        )
                      ),
                      el("label", {
                        className: "screen-time-field-label",
                        for: "screen-time-daily-limit-input",
                        "data-i18n": "screen-time-limit-label",
                        text: "Максимальний час"
                      }),
                      el(
                        "div",
                        { className: "screen-time-input-with-unit" },
                        el("input", {
                          type: "number",
                          id: "screen-time-daily-limit-input",
                          className: "screen-time-input",
                          min: "1",
                          max: "24",
                          step: "0.5",
                          placeholder: "3"
                        }),
                        el("span", {
                          className: "screen-time-input-unit",
                          "data-i18n": "screen-time-hours-per-day",
                          text: "год / день"
                        }),
                        el(
                          "button",
                          {
                            type: "button",
                            className: "screen-time-button-deleted btn-danger"
                          },
                          icon("delete", 16),
                          el("span", {
                            "data-i18n": "screen-time-button-deleted",
                            text: "Видалити ліміт"
                          })
                        )
                      )
                    ),
                    el(
                      "div",
                      { className: "screen-time-setting-card" },
                      el(
                        "div",
                        { className: "screen-time-setting-heading" },
                        el(
                          "span",
                          { className: "screen-time-setting-icon" },
                          icon("bedtime")
                        ),
                        el(
                          "div",
                          {},
                          el("h4", {
                            className: "screen-time-card-title",
                            "data-i18n": "screen-time-sleep-schedule",
                            text: "Час сну"
                          }),
                          el("p", {
                            className: "screen-time-card-description",
                            "data-i18n": "screen-time-sleep-info",
                            text: "Вкажіть період, коли хочете відпочити від застосунку."
                          })
                        )
                      ),
                      el(
                        "div",
                        { className: "screen-time-sleep-toggle switch-row" },
                        el("span", {
                          "data-i18n": "screen-time-sleep-enabled",
                          text: "Увімкнути час сну"
                        }),
                        el(
                          "label",
                          {
                            className: "vv-switch",
                            for: "screen-time-sleep-enabled"
                          },
                          el("input", {
                            type: "checkbox",
                            id: "screen-time-sleep-enabled",
                            checked: false
                          }),
                          el("span", { className: "vv-switch-slider" })
                        )
                      ),
                      el(
                        "div",
                        { className: "screen-time-sleep-times" },
                        el(
                          "div",
                          { className: "form-row" },
                          el("label", {
                            for: "screen-time-bedtime",
                            "data-i18n": "screen-time-bedtime",
                            text: "Відбій"
                          }),
                          el("input", {
                            type: "time",
                            id: "screen-time-bedtime",
                            className: "screen-time-input",
                            value: "22:00"
                          })
                        ),
                        el(
                          "div",
                          { className: "form-row" },
                          el("label", {
                            for: "screen-time-wake-time",
                            "data-i18n": "screen-time-wake-time",
                            text: "Підйом"
                          }),
                          el("input", {
                            type: "time",
                            id: "screen-time-wake-time",
                            className: "screen-time-input",
                            value: "07:00"
                          })
                        )
                      )
                    )
                  )
                )
              ),

              // Підтримка й безпека
              el(
                "div",
                {
                  className: "settings-panel settings-panel-stack is-inactive",
                  dataset: { settingsPanel: "account" }
                },

                // Допомога
                el(
                  "div",
                  { className: "panel-card" },

                  el(
                    "h3",
                    {
                      className: "section-title",
                      style: { marginBottom: "12px" }
                    },
                    icon("support_agent"),
                    el("span", {
                      "data-i18n": "help-zone",
                      text: "Допомога"
                    })
                  ),

                  el(
                    "div",
                    {
                      style: {
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "10px"
                      }
                    },

                    buildHelpButton(
                      "open-rules-again-btn",
                      "gavel",
                      "Правила спільноти"
                    ),

                    buildHelpButton(
                      "open-privacy-policy-btn",
                      "privacy_tip",
                      "Політика конфіденційності"
                    ),

                    buildHelpButton(
                      "support-project-btn",
                      "volunteer_activism",
                      "Підтримати проєкт"
                    )
                  )
                ),
                el(
                  "div",
                  { className: "panel-card" },

                  el(
                    "h3",
                    {
                      className: "section-title"
                    },
                    icon("database"),
                    el("span", {
                      "data-i18n": "data-management",
                      text: "Керування даними"
                    })
                  ),

                  el(
                    "button",
                    {
                      type: "button",
                      id: "export-comments-btn",
                      className: "btn"
                    },
                    icon("download"),
                    el("span", {
                      "data-i18n": "export-history-comments",
                      text: "Експортувати історію коментарів"
                    })
                  ),
                  el(
                    "button",
                    {
                      type: "button",
                      id: "export-my-videos-btn",
                      className: "btn"
                    },
                    icon("archive"),
                    el("span", {
                      "data-i18n": "export-my-videos",
                      text: "Експортувати мої відео"
                    })
                  )
                  ),
                // Небезпечна зона
                el(
                  "div",
                  { className: "panel-card" },

                  el(
                    "h3",
                    {
                      className: "section-title",
                      style: {
                        marginBottom: "12px",
                        color: "#fca5a5"
                      }
                    },
                    icon("warning"),
                    el("span", {
                      "data-i18n": "danger-zone",
                      text: "Небезпечна зона"
                    })
                  ),

                  el(
                    "button",
                    {
                      type: "button",
                      id: "delete-account-btn",
                      className: "btn btn-danger"
                    },
                    icon("delete_forever"),
                    el("span", {
                      "data-i18n": "delete-account",
                      text: "Видалити акаунт"
                    })
                  )
                )
              )
            )
          )
        )
      )
    );
  };
})(window);
