
(function (global) {
  'use strict';

  const SOURCE = 'videos';
  const TARGET = 'feed/videos';

  let running = false;

  async function migrateVideos() {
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
      const videos = snapshot.val() || {};

      let migrated = 0;
      let skipped = 0;

      for (const [videoId, video] of Object.entries(videos)) {
        if (!video || typeof video !== 'object') {
          skipped++;
          continue;
        }

        const feedData = {
  author: video.author || '',
  authorAvatar: video.authorAvatar || '',
  authorColor: video.authorColor || '',
  private: Boolean(video.private),
  nsfw: Boolean(video.nsfw),
  domainRestrict: Boolean(video.domainRestrict),
  disabledComments: Boolean(video.disabledComments),
  autoDelete24h: Boolean(video.autoDelete24h),
  expiresAt: video.expiresAt || null,
  banduraExtra: video.banduraExtra || null,
  authorUid: video.authorUid || '',
  publishDate: video.publishDate || '',
  title: video.title || '',
  views: Number(video.views) || 0,
  boostCount: Number(video.boostCount) || 0,
  thumbnail: video.thumbnail || '',
  contentType: 'video'
};

        await db.ref(`${TARGET}/${videoId}`).set(feedData);

        migrated++;
      }

      return { migrated, skipped };

    } finally {
      running = false;
    }
  }

  global.VVMigration = global.VVMigration || {};
  global.VVMigration.migrateVideos = migrateVideos;

})(window);
