(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PirateStudentNotifications = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const timeValue = value => {
    if (!value) return 0;
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  };

  function collectEvents({ student, cls, automaticAchievements = [] }) {
    if (!student || !cls) return [];
    const catalog = new Map([
      ...automaticAchievements.map(item => [item.id, item]),
      ...(cls.achievements || []).map(item => [item.id, item])
    ]);
    const events = [];
    const achievementIds = new Set();
    const awards = Array.isArray(student.achievementAwards) && student.achievementAwards.length
      ? student.achievementAwards
      : (student.awardedAchievements || []).map(item => ({ ...item, type: 'manual' }));

    awards.forEach((award, index) => {
      const achievementId = award.achievementId || award.id;
      if (!achievementId) return;
      achievementIds.add(achievementId);
      const definition = catalog.get(achievementId) || {};
      const awardId = award.id || `${award.type || 'manual'}_${achievementId}_${index}`;
      events.push({
        id: `achievement:${awardId}`, type: 'achievement', achievementId,
        title: award.titleSnapshot || definition.name || 'Новое достижение',
        description: award.descriptionSnapshot || definition.description || definition.desc || 'В коллекции появилась новая награда.',
        iconPath: award.iconPathSnapshot || definition.iconPath || 'assets/achievements/12-star.webp',
        fincoins: Math.max(0, Number(award.fincoinsSnapshot ?? award.fincoins ?? definition.fincoins) || 0),
        teacherComment: award.teacherComment || '', timestamp: award.awardedAt || null,
        sortTime: timeValue(award.awardedAt), sortOrder: 2
      });
    });

    (student.achievements || []).forEach(rawId => {
      const achievementId = String(rawId).replace(/^manual_/, '');
      if (!achievementId || achievementIds.has(achievementId)) return;
      const definition = catalog.get(achievementId);
      if (!definition) return;
      achievementIds.add(achievementId);
      events.push({
        id: `achievement:owned:${achievementId}`, type: 'achievement', achievementId,
        title: definition.name || 'Новое достижение',
        description: definition.description || definition.desc || 'В коллекции появилась новая награда.',
        iconPath: definition.iconPath || 'assets/achievements/12-star.webp',
        fincoins: Math.max(0, Number(definition.fincoins) || 0), teacherComment: '', timestamp: null,
        sortTime: 0, sortOrder: 1, legacy: true
      });
    });

    (cls.transactions || []).forEach((transaction, index) => {
      if (transaction.student_id !== student.id && transaction.studentId !== student.id) return;
      if (transaction.category === 'achievement_bonus' || transaction.category === 'challenge_reward') return;
      const amount = Number(transaction.balanceDelta ?? transaction.amount ?? 0);
      if (!Number.isFinite(amount) || amount <= 0) return;
      const transactionId = transaction.id || transaction.operationId || `${timeValue(transaction.timestamp || transaction.createdAt)}_${index}`;
      const timestamp = transaction.timestamp || transaction.createdAt || null;
      events.push({
        id: `fincoins:${transactionId}`, type: 'fincoins', amount,
        title: `+${amount.toLocaleString('ru-RU')} финкоинов`,
        description: transaction.description || 'Новое начисление', timestamp,
        sortTime: timeValue(timestamp), sortOrder: 0
      });
    });

    (cls.challenges || []).forEach(challenge => {
      if (challenge.studentId !== student.id) return;
      if (challenge.status === 'pending') events.push({
          id: `challenge:${challenge.id}`, type: 'challenge', challengeId: challenge.id,
          title: challenge.title, description: challenge.description,
          reward: Math.max(0, Number(challenge.reward) || 0), timestamp: challenge.createdAt || null,
          sortTime: timeValue(challenge.createdAt), sortOrder: 3
        });
      if (challenge.status === 'completed' && Number(challenge.reward) > 0) events.push({
        id: `challenge-completed:${challenge.id}`, type: 'fincoins', challengeId: challenge.id,
        amount: Number(challenge.reward), fincoins: Number(challenge.reward),
        title: `Вызов выполнен: +${Number(challenge.reward).toLocaleString('ru-RU')}`,
        description: challenge.title || 'Награда за выполненный вызов', timestamp: challenge.completedAt || null,
        sortTime: timeValue(challenge.completedAt), sortOrder: 4
      });
    });

    (cls.rewardSuggestions || []).forEach(suggestion => {
      if (suggestion.studentId !== student.id || !['approved', 'rejected'].includes(suggestion.status)) return;
      events.push({
        id: `suggestion:${suggestion.id}:${suggestion.status}`, type: 'suggestion', suggestionId: suggestion.id,
        title: suggestion.status === 'approved' ? 'Твоя идея одобрена!' : 'Учитель рассмотрел твою идею',
        description: suggestion.status === 'approved'
          ? `Награда «${suggestion.title}» появилась в магазине.`
          : (suggestion.rejectionReason || `Идея «${suggestion.title}» пока не принята.`),
        timestamp: suggestion.processedAt || null, sortTime: timeValue(suggestion.processedAt), sortOrder: 5
      });
    });

    return events.sort((left, right) => left.sortTime - right.sortTime || left.sortOrder - right.sortOrder || left.id.localeCompare(right.id));
  }

  function selectUnseen(events, seenIds, limit = 5) {
    const seen = seenIds instanceof Set ? seenIds : new Set(seenIds || []);
    const unseen = events.filter(event => !seen.has(event.id));
    const queue = unseen.slice(-Math.max(1, limit));
    return { queue, skipped: unseen.slice(0, Math.max(0, unseen.length - queue.length)) };
  }

  function storageKey(classId, studentId) {
    return `pirateStudentNotices:v1:${classId}:${studentId}`;
  }

  return { collectEvents, selectUnseen, storageKey };
});
