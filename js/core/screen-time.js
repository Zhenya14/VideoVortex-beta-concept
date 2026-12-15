
(function (global) {
  "use strict";

  const TRACK_INTERVAL = 30 * 1000;

  let trackingInterval = null;
  let currentUid = null;
  let lastTick = null;
  let checking = false;

  let usedSeconds = null;
  let limitSeconds = null;
  function resumeTracking() {
    if (!currentUid || trackingInterval !== null) return;

    lastTick = null;
    trackingInterval = setInterval(trackUsage, TRACK_INTERVAL);
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }

  function pauseTracking() {
    if (trackingInterval !== null) {
      clearInterval(trackingInterval);
      trackingInterval = null;
    }

    document.removeEventListener("visibilitychange", handleVisibilityChange);
    lastTick = null;
  }

  // Отримання поточної дати
  function getToday() {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  }

  // Отримання поточного часу
  function getCurrentTime() {
    return new Date().toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  }

  // Отримання налаштувань
  async function getSettings(uid) {
    const snapshot = await global.db
      .ref(`users/${uid}/screenTime`)
      .once("value");

    return snapshot.val();
  }
 function formatTime(limitSeconds) {
  const hours = Math.floor(limitSeconds / 3600);
  const minutes = Math.floor((limitSeconds % 3600) / 60);

  return hours > 0
    ? `${hours} год ${minutes} хв`
    : `${minutes} хв`;
}

function updateUsage() {
  if (limitSeconds === null || limitSeconds <= 0) return;

  const progress = document.getElementById("usage-progress-fill");

  if (!progress) return;

  const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);

  const percent = Math.min(
    100,
    (usedSeconds / limitSeconds) * 100
  );

  progress.style.width = `${percent}%`;

  if (remainingSeconds <= 900) {
    progress.style.backgroundColor = "red";
  } else if (remainingSeconds <= 1800) {
    progress.style.backgroundColor = "orange";
  } else {
    progress.style.backgroundColor = "#3985ff";
  }
}


function updateScreenTime() {
  const element = document.getElementById("used-time");

  if (element) {
    element.textContent = formatTime(usedSeconds);
  }

  updateUsage();
}



  // Отримання використаного часу
  
async function getUsage(uid) {
  const snapshot = await global.db
    .ref(`users/${uid}/screenTimeUsage`)
    .once("value");

  const data = snapshot.val();

  if (!data || data.date !== getToday()) {
    usedSeconds = 0;
  } else {
    usedSeconds = Number(data.usedSeconds) || 0;
  }

  updateScreenTime();

  return usedSeconds;
}


  // Перевірка часу сну
  async function checkSleepTime(uid) {
    const settings = await getSettings(uid);
    const sleep = settings?.sleep;

    if (!sleep?.enabled) return false;

    const currentTime = getCurrentTime();

    if (sleep.bedtime > sleep.wakeTime) {
      return (
        currentTime >= sleep.bedtime ||
        currentTime < sleep.wakeTime
      );
    }

    return (
      currentTime >= sleep.bedtime &&
      currentTime < sleep.wakeTime
    );
  }

  // Перевірка денного ліміту
  
async function checkDailyLimit(uid) {
  const settings = await getSettings(uid);

  if (settings?.dailyLimit == null) {
    limitSeconds = null;
    return false;
  }

  limitSeconds = Number(settings.dailyLimit) * 3600;

  usedSeconds = await getUsage(uid);

  updateScreenTime();

  return usedSeconds >= limitSeconds;
}


  // Загальна перевірка доступу
  async function checkAccess(uid) {
    const sleepBlocked = await checkSleepTime(uid);

    if (sleepBlocked) {
      return {
        allowed: false,
        reason: "sleep"
      };
    }

    const limitBlocked = await checkDailyLimit(uid);

    if (limitBlocked) {
      return {
        allowed: false,
        reason: "dailyLimit"
      };
    }

    return {
      allowed: true,
      reason: null
    };
  }

  // Запис використаного часу
  async function addUsage(uid, seconds) {
    const ref = global.db.ref(
      `users/${uid}/screenTimeUsage`
    );

    const today = getToday();

    const result = await ref.transaction((data) => {
      if (!data || data.date !== today) {
        data = {
          date: today,
          usedSeconds: 0
        };
      }

      data.usedSeconds =
        (Number(data.usedSeconds) || 0) + seconds;

      return data;
    });

    return result.snapshot.val();
  }

  // Відображення блокування
  
function showBlockedScreen(reason) {
  const isSleep = reason === "sleep";

  const title = isSleep
    ? "Час відпочинку"
    : "Денний ліміт вичерпано";

  const message = isSleep
    ? "Зараз у вас час сну. VideoVortex буде доступний після завершення встановленого часу відпочинку."
    : "Ви використали весь доступний час на сьогодні. Завтра ліміт буде оновлено.";

  const symbol = isSleep ? "bedtime" : "hourglass_top";

  let overlay = document.getElementById(
    "screen-time-block-overlay"
  );

  if (!overlay) {
    overlay = global.VVScreenTimeOverlay.create();
    document.body.appendChild(overlay);
  }

  overlay.querySelector("#screen-time-symbol").textContent = symbol;
  overlay.dataset.screenTimeReason = reason;
  overlay.querySelector("#screen-time-title").textContent = title;
  overlay.querySelector("#screen-time-message").textContent = message;

  overlay.style.display = "flex";
  overlay.style.pointerEvents = "auto";

  document.body.style.overflow = "hidden";
}


  // Приховування блокування
  function hideBlockedScreen() {
    const overlay = document.getElementById(
      "screen-time-block-overlay"
    );

    if (overlay) {
      overlay.style.display = "none";
    }
  }

  // Перевірка та оновлення доступу
  async function updateAccess() {
    if (!currentUid || checking) return;

    checking = true;

    try {
      const access = await checkAccess(currentUid);

      if (access.allowed) {
        hideBlockedScreen();
        resumeTracking();
      } else {
        showBlockedScreen(access.reason);
        pauseTracking();
      }
    } catch (error) {
      console.error("Screen time access error:", error);
    } finally {
      checking = false;
    }
  }

  // Облік використаного часу
  async function trackUsage() {
    if (!currentUid || document.hidden) {
      lastTick = null;
      return;
    }

    const now = Date.now();

    if (lastTick === null) {
      lastTick = now;
      return;
    }

    const elapsedSeconds = Math.floor(
      (now - lastTick) / 1000
    );

    lastTick = now;

    if (elapsedSeconds <= 0) return;

    try {
      await addUsage(currentUid, elapsedSeconds);
      await updateAccess();
    } catch (error) {
      console.error("Screen time tracking error:", error);
    }
  }

  // Запуск відстеження
  function startTracking(uid) {
    stopTracking();

    if (!uid || !global.db) return;

    currentUid = uid;
    lastTick = null;

    updateAccess();
    resumeTracking();
  }

  // Обробка перемикання вкладки
  function handleVisibilityChange() {
    if (document.hidden) {
      lastTick = null;
    } else {
      lastTick = null;
      updateAccess();
    }
  }

  // Зупинка відстеження
  function stopTracking() {
    pauseTracking();
    currentUid = null;
  }

  // Публічні функції модуля
  global.VVScreenTime = {
  getToday,
  getSettings,
  getUsage,
  checkSleepTime,
  checkDailyLimit,
  checkAccess,
  addUsage,
  showBlockedScreen,
  hideBlockedScreen,
  updateAccess,
  updateScreenTime,
  updateUsage,
  startTracking,
  stopTracking
};

})(window);