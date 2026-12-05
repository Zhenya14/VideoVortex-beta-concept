
(function (global) {
  'use strict';

  const SOURCE = 'photos';
  const TARGET = 'feed/photos';

  let running = false;

  async function migratePhotos() {
    if (running) {
      throw new Error('Міграція вже виконується.');
    }

    const user = global.auth?.currentUser;
    const db = global.db;

    if (!user || !db) {
      throw new Error('Потрібна авторизація.');
    }

    running = true;

    try {
      const roleSnapshot = await db
        .ref(`users/${user.uid}/role`)
        .once('value');

      const role = roleSnapshot.val();

      if (role !== 'moderator' && role !== 'owner') {
        throw new Error('Недостатньо прав.');
      }

      const snapshot = await db.ref(SOURCE).once('value');
      const photos = snapshot.val() || {};

      let migrated = 0;
      let skipped = 0;

      for (const [photoId, photo] of Object.entries(photos)) {
        if (!photo || typeof photo !== 'object') {
          skipped++;
          continue;
        }

        const feedData = {
          authorAvatar: photo.authorAvatar,
          author: photo.author,
          description: photo.description|| null,
          authorUid: photo.authorUid || '',
          publishDate: photo.publishDate || null,
          title: photo.title || '',
          url: photo.url || '',
          contentType: 'photo'
        };

        await db.ref(`${TARGET}/${photoId}`).set(feedData);

        migrated++;
      }

      return { migrated, skipped };

    } finally {
      running = false;
    }
  }

  global.VVMigration = global.VVMigration || {};
  global.VVMigration.migratePhotos = migratePhotos;

})(window);
