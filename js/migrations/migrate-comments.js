(function (global) {
  'use strict';

  const OLD_PATH = 'comments';
  const NEW_PATH = 'commentsByVideo';

  let migrationRunning = false;

  function isValidKey(value) {
    return (
      typeof value === 'string' &&
      value.trim().length > 0 &&
      !/[.#$[\]/]/.test(value)
    );
  }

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
      // Перевіряємо роль
      const roleSnapshot = await db
        .ref(`users/${user.uid}/role`)
        .once('value');

      const role = roleSnapshot.val();

      if (role !== 'moderator' && role !== 'owner') {
        throw new Error('Недостатньо прав для міграції.');
      }

      console.log('[VVMigration] Початок міграції');

      // Завантажуємо старі коментарі
      const oldSnapshot = await db
        .ref(OLD_PATH)
        .once('value');

      const oldComments = oldSnapshot.val() || {};
      const entries = Object.entries(oldComments);

      let migrated = 0;
      let invalid = 0;
      let failed = 0;

      console.log('Знайдено коментарів:', entries.length);

      // Формуємо список коректних записів
      const validComments = [];

      for (const [commentId, comment] of entries) {
        if (
          !isValidKey(commentId) ||
          !comment ||
          typeof comment !== 'object' ||
          !isValidKey(comment.videoKey) ||
          typeof comment.comment !== 'string' ||
          typeof comment.authorUid !== 'string' ||
          typeof comment.email !== 'string'
        ) {
          invalid++;
          continue;
        }

        validComments.push({
          commentId,
          videoKey: comment.videoKey,
          comment: {
            ...comment,
            videoKey: comment.videoKey
          }
        });
      }

      // Записуємо по 20 коментарів
      const chunkSize = 20;

      for (
        let i = 0;
        i < validComments.length;
        i += chunkSize
      ) {
        const chunk = validComments.slice(i, i + chunkSize);

        const results = await Promise.allSettled(
          chunk.map(item =>
            db
              .ref(
                `${NEW_PATH}/${item.videoKey}/${item.commentId}`
              )
              .set(item.comment)
          )
        );

        for (const result of results) {
          if (result.status === 'fulfilled') {
            migrated++;
          } else {
            failed++;
            console.error(
              '[VVMigration] Помилка запису:',
              result.reason
            );
          }
        }

        console.log(
          `Оброблено: ${Math.min(i + chunkSize, validComments.length)} / ${validComments.length}`
        );
      }

      const result = {
        found: entries.length,
        migrated,
        invalid,
        failed
      };

      console.log('[VVMigration] Результат:', result);

      return result;

    } finally {
      migrationRunning = false;
    }
  }

  global.VVMigration = {
    migrateComments
  };

  console.log('[VVMigration] Модуль завантажено');

})(window);
