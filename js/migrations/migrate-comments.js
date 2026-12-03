
(function (global) {
  'use strict';

  const OLD_PATH = 'comments';

  const NEW_PATHS = {
    byVideo: 'commentsByVideo',
  };

  let migrationRunning = false;

  async function migrateComments() {
    if (migrationRunning) {
      throw new Error('Міграція вже виконується.');
    }

    const user = global.auth?.currentUser;
    const db = global.db;

    if (!user || !db) {
      throw new Error('Потрібна авторизація Firebase.');
    }

    migrationRunning = true;

    try {
      // Перевіряємо роль користувача
      const roleSnapshot = await db
        .ref(`users/${user.uid}/role`)
        .once('value');

      const role = roleSnapshot.val();

      if (role !== 'moderator' && role !== 'owner') {
        throw new Error('Недостатньо прав для міграції.');
      }

      console.log('VideoVortex: початок міграції');

      // Завантажуємо старі коментарі
      const oldSnapshot = await db
        .ref(OLD_PATH)
        .once('value');

      const oldComments = oldSnapshot.val() || {};

      // Отримуємо унікальні videoKey
      const videoKeys = [
        ...new Set(
          Object.values(oldComments)
            .filter(comment =>
              comment &&
              typeof comment.videoKey === 'string' &&
              comment.videoKey.trim() &&
              !comment.videoKey.includes('/')
            )
            .map(comment => comment.videoKey)
        )
      ];

      // Читаємо нові коментарі окремо для кожного відео
      const newComments = {};

      for (const videoKey of videoKeys) {
        const snapshot = await db
          .ref(NEW_PATHS.byVideo)
          .child(videoKey)
          .once('value');

        newComments[videoKey] = snapshot.val() || {};
      }

      const updates = {};

      let migrated = 0;
      let skipped = 0;
      let invalid = 0;

      for (const [commentId, comment] of Object.entries(oldComments)) {
        if (!comment || typeof comment !== 'object') {
          invalid++;
          continue;
        }

        const videoKey = comment.videoKey;
        const authorUid = comment.authorUid;

        if (
          typeof videoKey !== 'string' ||
          !videoKey.trim() ||
          videoKey.includes('/') ||
          videoKey.includes('.') ||
          videoKey.includes('#') ||
          videoKey.includes('$') ||
          videoKey.includes('[') ||
          videoKey.includes(']')
        ) {
          invalid++;
          continue;
        }

        // Перевіряємо дублікати
        if (
          newComments[videoKey] &&
          Object.prototype.hasOwnProperty.call(
            newComments[videoKey],
            commentId
          )
        ) {
          skipped++;
          continue;
        }

        // Основний запис за відео
        updates[
          `${NEW_PATHS.byVideo}/${videoKey}/${commentId}`
        ] = {
          ...comment,
          videoKey
        };

        // Індекс за автором
        if (
          typeof authorUid === 'string' &&
          authorUid.trim() &&
          !/[.#$[\]/]/.test(authorUid)
        ) {
          updates[
            `${NEW_PATHS.byUser}/${authorUid}/${commentId}`
          ] = {
            videoKey,
            commentId,
            publishDate: comment.publishDate || null
          };
        }

        // Інформація про міграцію
        updates[
          `${NEW_PATHS.migration}/${commentId}`
        ] = {
          migrated: true,
          migratedAt: new Date().toISOString(),
          migratedBy: user.uid,
          videoKey
        };

        migrated++;
      }

      console.log('Знайдено:', Object.keys(oldComments).length);
      console.log('До перенесення:', migrated);
      console.log('Пропущено:', skipped);
      console.log('Некоректних:', invalid);

      if (migrated === 0) {
        return { migrated, skipped, invalid };
      }

      // Записуємо пакетами
      const entries = Object.entries(updates);
      const chunkSize = 300;

      for (let i = 0; i < entries.length; i += chunkSize) {
        const chunk = Object.fromEntries(
          entries.slice(i, i + chunkSize)
        );

        await db.ref().update(chunk);

        console.log(
          `Записано ${Math.min(i + chunkSize, entries.length)} / ${entries.length}`
        );
      }

      console.log('Міграцію завершено.');

      return { migrated, skipped, invalid };

    } finally {
      migrationRunning = false;
    }
  }

  global.VVMigration = {
    migrateComments
  };

  console.log('[VVMigration] Модуль завантажено');

})(window);
