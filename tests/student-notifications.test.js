const test = require('node:test');
const assert = require('node:assert/strict');
const notices = require('../student-notifications.js');

const automaticAchievements = [{ id: 'first_coin', name: 'Первый финкоин', desc: 'Получить первую монету', iconPath: 'first.webp' }];

test('student notifications collect fincoins, achievements, and pending challenges without duplicating bonuses', () => {
  const student = {
    id: 'student-1', achievements: ['first_coin', 'manual_teamwork'],
    achievementAwards: [
      { id: 'auto-1', achievementId: 'first_coin', type: 'automatic', awardedAt: '2026-12-16T10:00:00.000Z' },
      { id: 'manual-1', achievementId: 'teamwork', type: 'manual', awardedAt: '2026-12-16T10:01:00.000Z', titleSnapshot: 'Командный штурман', fincoinsSnapshot: 5 }
    ]
  };
  const cls = {
    achievements: [{ id: 'teamwork', name: 'Командный штурман', description: 'Помощь команде' }],
    transactions: [
      { id: 'income-1', studentId: 'student-1', balanceDelta: 10, description: 'За урок', timestamp: '2026-12-16T09:00:00.000Z' },
      { id: 'bonus-1', studentId: 'student-1', balanceDelta: 5, category: 'achievement_bonus', timestamp: '2026-12-16T10:01:00.000Z' },
      { id: 'expense-1', studentId: 'student-1', balanceDelta: -3, timestamp: '2026-12-16T11:00:00.000Z' }
    ],
    challenges: [
      { id: 'challenge-1', studentId: 'student-1', title: 'Составить бюджет', description: 'Заполни таблицу', reward: 15, status: 'pending', createdAt: '2026-12-16T12:00:00.000Z' },
      { id: 'challenge-2', studentId: 'student-1', title: 'План накоплений', reward: 20, status: 'completed', completedAt: '2026-12-16T13:00:00.000Z' }
    ],
    rewardSuggestions: [{ id: 'suggestion-1', studentId: 'student-1', title: 'Выбрать музыку', status: 'approved', processedAt: '2026-12-16T14:00:00.000Z' }]
  };
  const events = notices.collectEvents({ student, cls, automaticAchievements });
  assert.deepEqual(events.map(event => event.type), ['fincoins', 'achievement', 'achievement', 'challenge', 'fincoins', 'suggestion']);
  assert.equal(events.filter(event => event.type === 'fincoins').length, 2);
  assert.equal(events.find(event => event.achievementId === 'teamwork').fincoins, 5);
  assert.equal(events.find(event => event.type === 'challenge').reward, 15);
  assert.equal(events.find(event => event.id === 'challenge-completed:challenge-2').amount, 20);
  assert.match(events.find(event => event.type === 'suggestion').description, /магазине/);
});

test('student notifications show only latest unseen items', () => {
  const events = Array.from({ length: 7 }, (_, index) => ({ id: `event-${index}` }));
  const result = notices.selectUnseen(events, new Set(['event-1']), 3);
  assert.deepEqual(result.queue.map(event => event.id), ['event-4', 'event-5', 'event-6']);
  assert.deepEqual(result.skipped.map(event => event.id), ['event-0', 'event-2', 'event-3']);
});
