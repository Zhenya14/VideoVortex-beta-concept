(function (global) {
  'use strict';

  let verificationPoll = null;

  function isMotionReduced() {
    return (
      document.body.classList.contains("reduced-motion") ||
      global.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
  }

  function extractAuthCode(err) {
    if (!err) return "";
    if (typeof err.code === "string" && err.code) {
      return err.code.toLowerCase();
    }
    const raw = String(err.message || "");
    try {
      const parsed = JSON.parse(raw);
      const nestedMsg = parsed?.error?.message || parsed?.message;
      if (nestedMsg) return String(nestedMsg).toLowerCase();
    } catch (_) {}
    return raw.toLowerCase();
  }

  function formatAuthError(err) {
    const code = extractAuthCode(err);
    const tr = (key, fallback) => (global.t ? global.t(key) : fallback);

    if (
      code.includes("invalid_login_credentials") ||
      code.includes("invalid-credential") ||
      code.includes("wrong-password") ||
      code.includes("invalid_password") ||
      code.includes("user-not-found") ||
      code.includes("email_not_found")
    ) {
      return tr("auth-err-invalid-credentials", "Невірна пошта або пароль");
    }
    if (code.includes("email-already-in-use") || code.includes("email_exists")) {
      return tr("auth-err-email-exists", "Ця електронна пошта вже використовується");
    }
    if (code.includes("invalid-email") || code.includes("invalid_email")) {
      return tr("auth-err-invalid-email", "Некоректна адреса електронної пошти");
    }
    if (code.includes("weak-password") || code.includes("weak_password")) {
      return tr("auth-err-weak-password", "Пароль занадто слабкий (мінімум 6 символів)");
    }
    if (code.includes("too-many-requests") || code.includes("too_many_attempts")) {
      return tr("auth-err-too-many", "Забагато спроб. Спробуйте пізніше");
    }
    if (code.includes("user-disabled") || code.includes("user_disabled")) {
      return tr("auth-err-disabled", "Цей обліковий запис вимкнено");
    }
    if (code.includes("network-request-failed") || code.includes("network")) {
      return tr("auth-err-network", "Помилка мережі. Перевірте інтернет-з'єднання");
    }

    const msg = String(err?.message || "").trim();
    if (!msg || msg.startsWith("{")) {
      return tr("auth-err-invalid-credentials", "Невірна пошта або пароль");
    }
    return msg;
  }

  function getAuthErrorFields(err, mode) {
    const code = extractAuthCode(err);
    if (mode === "reset") return ["#reset-email"];
    if (mode === "signup") {
      if (code.includes("weak-password") || code.includes("weak_password")) {
        return ["#signup-password"];
      }
      if (
        code.includes("email-already-in-use") ||
        code.includes("email_exists") ||
        code.includes("invalid-email") ||
        code.includes("invalid_email")
      ) {
        return ["#signup-email"];
      }
      return ["#signup-email", "#signup-password"];
    }
    if (code.includes("user-disabled") || code.includes("user_disabled")) {
      return ["#login-email"];
    }
    return ["#login-email", "#login-password"];
  }

  function setAuthEnteringState(mode, labelKey) {
    const card = document.getElementById("auth-card");
    const banner = document.getElementById("auth-entering-banner");
    const spinner = document.getElementById("auth-entering-spinner");
    const check = document.getElementById("auth-entering-check");
    const label = document.getElementById("auth-entering-label");
    if (!card || !banner || !label) return;

    card.classList.remove("is-entering", "is-success");

    if (mode === "entering") {
      card.classList.add("is-entering");
      banner.classList.remove("hidden");
      spinner?.classList.remove("hidden");
      check?.classList.add("hidden");
      label.textContent = global.t?.(labelKey || "auth-entering") || "Виконується вхід...";
    } else if (mode === "success") {
      card.classList.add("is-success");
      banner.classList.remove("hidden");
      spinner?.classList.add("hidden");
      check?.classList.remove("hidden");
      label.textContent = global.t?.(labelKey || "auth-welcome") || "Ласкаво просимо!";
    } else {
      banner.classList.add("hidden");
      spinner?.classList.remove("hidden");
      check?.classList.add("hidden");
    }
  }

  function waitTransition(ms) {
    if (isMotionReduced() || ms <= 0) return Promise.resolve();
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function completeAuthFlow(toastMsg, toastType) {
    setAuthEnteringState("success", "auth-welcome");
    await waitTransition(320);
    setAuthEnteringState("idle");
    if (toastMsg) global.VV.showToast(toastMsg, toastType || "success");
    global.VVRouter.navigate("home");
  }

  function clearVerificationGate() {
    if (verificationPoll) {
      clearInterval(verificationPoll);
      verificationPoll = null;
    }
    document.getElementById("verification-gate")?.classList.add("hidden");
    document.body.classList.remove("vv-verification-locked");
  }

  async function handleEmailVerified() {
    clearVerificationGate();
    global.VV.showToast("Електронну пошту підтверджено", "success");
    global.VVRouter?.navigate?.("home");
  }

  function setVerificationGate(show, user) {
    if (!show) {
      clearVerificationGate();
      return;
    }

    const gate = document.getElementById("verification-gate");
    if (!gate) return;

    const emailNode = document.getElementById("verification-email");
    if (emailNode) emailNode.textContent = user?.email || "";
    gate.classList.remove("hidden");
    document.body.classList.add("vv-verification-locked");

    if (!verificationPoll) {
      verificationPoll = setInterval(async () => {
        const current = global.auth?.currentUser;
        if (!current) {
          clearVerificationGate();
          return;
        }
        try {
          await current.reload();
        } catch (_) {}
        if (current.emailVerified) await handleEmailVerified();
      }, 4000);
    }
  }

  function bindVerificationFocusCheck() {
    global.addEventListener?.("focus", async () => {
      if (!verificationPoll) return;
      const current = global.auth?.currentUser;
      if (!current) return;
      try {
        await current.reload();
      } catch (_) {}
      if (current.emailVerified) await handleEmailVerified();
    });
  }

  function resetPasswordFields() {
    document.querySelectorAll(".password-toggle-btn").forEach((btn) => {
      const targetId = btn.getAttribute("data-toggle-password");
      const input = targetId ? document.getElementById(targetId) : null;
      const iconEl = btn.querySelector(".material-symbols");
      if (input) input.type = "password";
      if (iconEl) iconEl.textContent = "visibility";
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", global.t?.("show-password") || "Показати пароль");
    });
  }

  function bindPasswordToggles() {
    document.querySelectorAll(".password-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-toggle-password");
        const input = targetId ? document.getElementById(targetId) : null;
        if (!input) return;

        const nextShow = input.type === "password";
        input.type = nextShow ? "text" : "password";
        const iconEl = btn.querySelector(".material-symbols");
        if (iconEl) iconEl.textContent = nextShow ? "visibility_off" : "visibility";
        btn.setAttribute("aria-pressed", nextShow ? "true" : "false");
        btn.setAttribute(
          "aria-label",
          nextShow
            ? global.t?.("hide-password") || "Приховати пароль"
            : global.t?.("show-password") || "Показати пароль"
        );
        input.focus();
      });
    });
  }

  function switchAuthMode(mode) {
    setAuthEnteringState("idle");
    global.VVBus?.emit("feedback:clear", { scope: "auth" });
    const tabLogin = document.getElementById("tab-login-btn");
    const tabSignup = document.getElementById("tab-signup-btn");
    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");
    const resetForm = document.getElementById("reset-password-form");

    tabLogin?.classList.toggle("btn-primary", mode === "login");
    tabSignup?.classList.toggle("btn-primary", mode === "signup");

    loginForm?.classList.toggle("hidden", mode !== "login");
    signupForm?.classList.toggle("hidden", mode !== "signup");
    resetForm?.classList.toggle("hidden", mode !== "reset");
  }

  function initAuthView() {
    bindPasswordToggles();

    document
      .getElementById("tab-login-btn")
      ?.addEventListener("click", () => switchAuthMode("login"));
    document
      .getElementById("tab-signup-btn")
      ?.addEventListener("click", () => switchAuthMode("signup"));
    document
      .getElementById("open-reset-form-btn")
      ?.addEventListener("click", () => switchAuthMode("reset"));
    document
      .getElementById("back-to-login-btn")
      ?.addEventListener("click", () => switchAuthMode("login"));

    document.getElementById("login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email")?.value.trim();
      const password = document.getElementById("login-password")?.value;
      if (!email || !password || !global.auth) return;

      global.VVBus?.emit("feedback:clear", { scope: "auth" });
      setAuthEnteringState("entering", "auth-entering");
      try {
        const cred = await global.auth.signInWithEmailAndPassword(email, password);
        const modSnap = await global.db
          .ref(`moderation/users/${cred.user.uid}/status`)
          .once("value")
          .catch(() => null);
        const status = modSnap?.val();
        if (status === "banned" || status === "disabled") {
          await global.auth.signOut();
          setAuthEnteringState("idle");
          global.VVFeedback.notify({
            scope: "auth",
            type: "error",
            message: "Ваш акаунт заблоковано адміністрацією",
            fields: ["#login-email"]
          });
          return;
        }
        if (cred.user.email && !cred.user.emailVerified) {
          setAuthEnteringState("idle");
          setVerificationGate(true, cred.user);
          global.VV.showToast("Підтвердьте електронну пошту для доступу", "info");
          return;
        }
        e.target.reset();
        resetPasswordFields();
        await completeAuthFlow("Успішний вхід!", "success");
      } catch (err) {
        setAuthEnteringState("idle");
        global.VVFeedback.notify({
          scope: "auth",
          type: "error",
          message: formatAuthError(err),
          fields: getAuthErrorFields(err, "login")
        });
      }
    });

    function parseBirthdateValue(value) {
      if (!value) return null;
      const s = String(value).trim();
      let birth = null;
      const m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
      if (m) {
        birth = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
        birth = new Date(s + "T00:00:00");
      } else {
        const d = new Date(s);
        if (!Number.isNaN(d.getTime())) birth = d;
      }
      if (!birth || Number.isNaN(birth.getTime())) return null;
      return birth;
    }

    function getAgeFromBirthdate(value) {
      const birth = parseBirthdateValue(value);
      if (!birth) return null;
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
      return age;
    }

    function syncParentalConsentUI() {
      const birthdate = document.getElementById("signup-birthdate")?.value || "";
      const age = getAgeFromBirthdate(birthdate);
      const under13 = age !== null && age < 13;
      document.getElementById("signup-under13-note")?.classList.toggle("hidden", !under13);
      document.getElementById("signup-parental-row")?.classList.toggle("hidden", !under13);
      document.getElementById("signup-parental-email-row")?.classList.toggle("hidden", !under13);
      if (!under13) {
        const cb = document.getElementById("signup-parental-consent");
        if (cb) cb.checked = false;
        const pe = document.getElementById("signup-parent-email");
        if (pe) pe.value = "";
      }
    }

    function maskBirthdateInput(el) {
      if (!el) return;
      const digits = (el.value || "").replace(/\D/g, "").slice(0, 8);
      let out = digits.slice(0, 2);
      if (digits.length > 2) out += "." + digits.slice(2, 4);
      if (digits.length > 4) out += "." + digits.slice(4, 8);
      el.value = out;
    }
    const birthInput = document.getElementById("signup-birthdate");
    birthInput?.addEventListener("input", (e) => { maskBirthdateInput(e.target); syncParentalConsentUI(); });
    birthInput?.addEventListener("change", syncParentalConsentUI);

    document.getElementById("signup-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("signup-name")?.value.trim();
      const supername = document.getElementById("signup-supername")?.value.trim();
      const email = document.getElementById("signup-email")?.value.trim();
      const birthdate = document.getElementById("signup-birthdate")?.value || "";
      const password = document.getElementById("signup-password")?.value;
      const parentalConsent = Boolean(document.getElementById("signup-parental-consent")?.checked);
      const parentEmail = document.getElementById("signup-parent-email")?.value.trim() || "";

      if (!name || !email || !password || !global.auth) {
        global.VVFeedback.notify({
          scope: "auth",
          type: "error",
          message: "Заповніть усі обов'язкові поля",
          fields: ["#signup-name", "#signup-email", "#signup-password"].filter(
            (sel) => !document.querySelector(sel)?.value.trim()
          )
        });
        return;
      }

      const age = getAgeFromBirthdate(birthdate);
      if (age !== null && age < 13) {
        syncParentalConsentUI();
        if (!parentEmail) {
          global.VVFeedback.notify({
            scope: "auth",
            type: "error",
            message: "Вкажіть email батьків або опікунів — на нього буде надіслано лист для схвалення.",
            fields: ["#signup-parent-email"]
          });
          return;
        }
        if (!parentalConsent) {
          global.VVFeedback.notify({
            scope: "auth",
            type: "error",
            message: "Користувачам молодше 13 років потрібне схвалення батьків або опікунів. Підтвердьте згоду, щоб продовжити.",
            fields: ["#signup-parental-consent"]
          });
          return;
        }
      }

      global.VVBus?.emit("feedback:clear", { scope: "auth" });
      setAuthEnteringState("entering", "auth-creating");
      try {
        const cred = await global.auth.createUserWithEmailAndPassword(email, password);
        const uid = cred.user.uid;
        const color = global.VV.pickSolidColor(name);

        const ageAtSignup = getAgeFromBirthdate(birthdate);
        const needsParentalApproval = ageAtSignup !== null && ageAtSignup < 13;
        const userProfile = {
          name,
          supername: supername || name.toLowerCase().replace(/\s+/g, "_"),
          email,
          birthdate,
          privateProfile: false,
          avatar: "",
          wallpaperId: global.VV.DEFAULT_THUMBNAIL,
          color,
          parentalConsent: needsParentalApproval ? Boolean(parentalConsent) : null,
          parentalConsentAt: needsParentalApproval && parentalConsent ? new Date().toISOString() : null,
          parentEmail: needsParentalApproval ? (parentEmail || "") : "",
          parentalApprovalStatus: needsParentalApproval ? "pending" : null,
          createdAt: new Date().toISOString()
        };

        await global.db.ref(`users/${uid}`).set(userProfile);
        await global.db.ref(`publicUsers/${uid}`).set({
          name: userProfile.name,
          supername: userProfile.supername,
          avatar: "",
          wallpaperId: global.VV.DEFAULT_THUMBNAIL,
          color,
          privateProfile: false
        });

        if (needsParentalApproval && parentEmail) {
          const approvalPayload = {
            uid,
            childName: name,
            childEmail: email,
            parentEmail,
            birthdate,
            status: "pending",
            createdAt: new Date().toISOString()
          };
          await global.db.ref(`parentalApprovals/${uid}`).set(approvalPayload);
          // Best-effort email send via Firebase callable function (if deployed).
          try {
            if (global.firebase?.functions) {
              const fn = global.firebase.app().functions('us-central1').httpsCallable('sendParentalApprovalEmail');
              await fn(approvalPayload);
            } else {
              // fallback: trigger HTTPS endpoint if available
              await fetch("https://us-central1-videovortex-235cd.cloudfunctions.net/sendParentalApprovalEmail", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(approvalPayload)
              }).catch(() => null);
            }
          } catch (mailErr) {
            console.warn("Parental approval email was not sent automatically:", mailErr);
          }
        }

        await cred.user.sendEmailVerification();
        e.target.reset();
        syncParentalConsentUI();
        resetPasswordFields();
        setAuthEnteringState("idle");
        setVerificationGate(true, cred.user);
        global.VV.showToast(needsParentalApproval && parentEmail
          ? "Акаунт створено. Лист для схвалення батьків/опікунів надіслано."
          : "Лист верифікації надіслано на пошту", "success");
      } catch (err) {
        setAuthEnteringState("idle");
        global.VVFeedback.notify({
          scope: "auth",
          type: "error",
          message: formatAuthError(err),
          fields: getAuthErrorFields(err, "signup")
        });
      }
    });

    document.getElementById("anonymous-login-btn")?.addEventListener("click", async () => {
      if (!global.auth) return;
      global.VVBus?.emit("feedback:clear", { scope: "auth" });
      setAuthEnteringState("entering", "auth-entering");
      try {
        const cred = await global.auth.signInAnonymously();
        const uid = cred.user.uid;
        await global.db.ref(`users/${uid}`).update({
          name: "Гість",
          anonymous: true,
          color: global.VV.pickSolidColor(uid),
          createdAt: new Date().toISOString()
        });
        await completeAuthFlow("Ви увійшли як гість", "info");
      } catch (err) {
        setAuthEnteringState("idle");
        global.VVFeedback.notify({
          scope: "auth",
          type: "error",
          message: formatAuthError(err)
        });
      }
    });

    bindVerificationFocusCheck();

    document.getElementById("resend-verification-btn")?.addEventListener("click", async () => {
      const user = global.auth?.currentUser;
      if (!user) return;
      try {
        await user.sendEmailVerification();
        const status = document.getElementById("verification-status");
        if (status) status.textContent = "Лист надіслано ще раз. Перевірте пошту.";
        global.VV.showToast("Лист верифікації надіслано повторно", "success");
      } catch (err) {
        global.VV.showToast(formatAuthError(err), "error");
      }
    });

    document.getElementById("delete-account-btn")?.addEventListener("click", async () => {
      const user = global.auth?.currentUser;
      if (!user) return;
      const confirmed =
        typeof global.confirm === "function"
          ? global.confirm("Видалити акаунт? Цю дію не можна скасувати.")
          : true;
      if (!confirmed) return;
      try {
        await global.db.ref(`users/${user.uid}`).remove();
        await global.db.ref(`publicUsers/${user.uid}`).remove();
        await user.delete();
        clearVerificationGate();
        global.VVRouter?.navigate?.("auth");
        global.VV.showToast("Акаунт видалено", "success");
      } catch (err) {
        global.VV.showToast(formatAuthError(err), "error");
      }
    });

    document.getElementById("logout-verification-btn")?.addEventListener("click", async () => {
      try {
        await global.auth?.signOut();
      } catch (_) {}
      clearVerificationGate();
      global.VVRouter?.navigate?.("auth");
    });

    document.getElementById("reset-password-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("reset-email")?.value.trim();
      if (!email || !global.auth) return;
      global.VVBus?.emit("feedback:clear", { scope: "auth" });
      setAuthEnteringState("entering", "auth-entering");
      try {
        await global.auth.sendPasswordResetEmail(email);
        e.target.reset();
        setAuthEnteringState("idle");
        switchAuthMode("login");
        global.VVFeedback.notify({
          scope: "auth",
          type: "success",
          message: "Лист для скидання пароля надіслано на пошту"
        });
      } catch (err) {
        setAuthEnteringState("idle");
        global.VVFeedback.notify({
          scope: "auth",
          type: "error",
          message: formatAuthError(err),
          fields: ["#reset-email"]
        });
      }
    });
  }

  global.VVViews = global.VVViews || {};
  global.VVViews.initAuthView = initAuthView;
  global.VVViews.switchAuthMode = switchAuthMode;
  global.VVViews.setVerificationGate = setVerificationGate;
})(window);
