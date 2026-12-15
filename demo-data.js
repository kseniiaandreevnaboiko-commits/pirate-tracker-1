(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PirateDemoData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ago = (days, hours = 12) => {
    const date = new Date();
    date.setHours(hours, 0, 0, 0);
    date.setDate(date.getDate() - days);
    return date.toISOString();
  };

  function createTransaction(id, studentId, balanceDelta, lifetimeDelta, description, days, category = 'earning') {
    return {
      id,
      student_id: studentId,
      amount: balanceDelta,
      balanceDelta,
      lifetimeDelta,
      type: balanceDelta < 0 ? 'expense' : 'income',
      category,
      description,
      timestamp: ago(days),
      seasonId: 'demo-season'
    };
  }

  function create() {
    const students = [
      { id: 'demo-vera', name: 'Вера', avatarId: 'brunette-girl', avatarSrc: 'student-avatar-brunette-girl.webp', balance: 135, fincoins_balance: 135, lifetimeEarned: 190, achievements: ['manual_demo-teamwork'] },
      { id: 'demo-misha', name: 'Миша', avatarId: 'captain-boy', avatarSrc: 'student-avatar-captain-boy.webp', balance: 92, fincoins_balance: 92, lifetimeEarned: 160, achievements: [] },
      { id: 'demo-sofia', name: 'София', avatarId: 'teal-bandana-girl', avatarSrc: 'student-avatar-teal-bandana-girl.webp', balance: 63, fincoins_balance: 63, lifetimeEarned: 120, achievements: ['manual_demo-presentation'] },
      { id: 'demo-artem', name: 'Артём', avatarId: 'green-scarf-boy', avatarSrc: 'student-avatar-green-scarf-boy.webp', balance: 48, fincoins_balance: 48, lifetimeEarned: 90, achievements: [] },
      { id: 'demo-alisa', name: 'Алиса', avatarId: 'redhead-girl', avatarSrc: 'student-avatar-redhead-girl.webp', balance: 30, fincoins_balance: 30, lifetimeEarned: 65, achievements: [] },
      { id: 'demo-dima', name: 'Дима', avatarId: 'blue-bandana-boy', avatarSrc: 'student-avatar-blue-bandana-boy.webp', balance: 18, fincoins_balance: 18, lifetimeEarned: 35, achievements: [] }
    ].map(student => ({
      ...student,
      flag: student.avatarSrc,
      pinAuth: null,
      seasonId: 'demo-season',
      economyVersion: 2,
      createdAt: ago(40, 10)
    }));

    const rewards = [
      { id: 'demo-reward-captain', name: 'Стать капитаном дня', category: 'privilege', price: 25, limit: 1, image: 'reward-pirate-hat.webp' },
      { id: 'demo-reward-game', name: 'Выбрать игру для класса', category: 'privilege', price: 55, limit: 1, image: 'reward-wheel.webp' },
      { id: 'demo-reward-notebook', name: 'Пиратский блокнот', category: 'prize', price: 68, limit: 1, image: 'reward-treasure-map.webp' },
      { id: 'demo-reward-treat', name: 'Сладкий приз', category: 'treat', price: 35, limit: 2, image: 'reward-treasure-chest.webp' },
      { id: 'demo-reward-hint', name: 'Дополнительная подсказка', category: 'study', price: 17, limit: 2, image: 'reward-compass.webp' }
    ].map(reward => ({ ...reward, createdAt: ago(35, 9) }));

    const transactions = [
      createTransaction('demo-tx-1', 'demo-vera', 120, 120, 'Верно составлен личный бюджет', 12),
      createTransaction('demo-tx-2', 'demo-vera', 70, 70, 'Победа в финансовой викторине', 5),
      createTransaction('demo-tx-3', 'demo-vera', -55, 0, 'Покупка: Выбрать игру для класса', 2, 'purchase'),
      createTransaction('demo-tx-4', 'demo-misha', 100, 100, 'Защита командного проекта', 11),
      createTransaction('demo-tx-5', 'demo-misha', 60, 60, 'Задание по теме «Сбережения»', 4),
      createTransaction('demo-tx-6', 'demo-misha', -68, 0, 'Покупка: Пиратский блокнот', 1, 'purchase'),
      createTransaction('demo-tx-7', 'demo-sofia', 70, 70, 'Практикум по безопасным покупкам', 10),
      createTransaction('demo-tx-8', 'demo-sofia', 50, 50, 'Активность на уроке', 3),
      createTransaction('demo-tx-9', 'demo-sofia', -57, 0, 'Покупка наград в прошлом сезоне', 2, 'purchase'),
      createTransaction('demo-tx-10', 'demo-artem', 50, 50, 'Домашнее задание без ошибок', 9),
      createTransaction('demo-tx-11', 'demo-artem', 40, 40, 'Финансовый квест', 2),
      createTransaction('demo-tx-12', 'demo-artem', -42, 0, 'Покупка награды', 1, 'purchase'),
      createTransaction('demo-tx-13', 'demo-alisa', 65, 65, 'Мини-проект «Моя цель»', 7),
      createTransaction('demo-tx-14', 'demo-alisa', -35, 0, 'Покупка: Сладкий приз', 1, 'purchase'),
      createTransaction('demo-tx-15', 'demo-dima', 35, 35, 'Первый финансовый маршрут', 6),
      createTransaction('demo-tx-16', 'demo-dima', -17, 0, 'Покупка: Дополнительная подсказка', 1, 'purchase')
    ];

    const requests = [
      { id: 'demo-request-pending', student_id: 'demo-sofia', reward_id: 'demo-reward-captain', reward_name: 'Стать капитаном дня', status: 'pending', createdAt: ago(0, 10), processedAt: null },
      { id: 'demo-request-1', student_id: 'demo-vera', reward_id: 'demo-reward-game', reward_name: 'Выбрать игру для класса', status: 'approved', createdAt: ago(3), processedAt: ago(2) },
      { id: 'demo-request-2', student_id: 'demo-misha', reward_id: 'demo-reward-notebook', reward_name: 'Пиратский блокнот', status: 'approved', createdAt: ago(2), processedAt: ago(1) },
      { id: 'demo-request-3', student_id: 'demo-alisa', reward_id: 'demo-reward-treat', reward_name: 'Сладкий приз', status: 'approved', createdAt: ago(2), processedAt: ago(1) },
      { id: 'demo-request-4', student_id: 'demo-dima', reward_id: 'demo-reward-hint', reward_name: 'Дополнительная подсказка', status: 'approved', createdAt: ago(2), processedAt: ago(1) }
    ];

    const challenges = [
      { id: 'demo-challenge-vera', groupId: 'demo-group-budget', studentId: 'demo-vera', title: 'Финансовый детектив', description: 'Найти три способа разумно сократить расходы на неделю.', reward: 20, status: 'accepted', createdAt: ago(1, 11), respondedAt: ago(1, 13) },
      { id: 'demo-challenge-misha', groupId: 'demo-group-savings', studentId: 'demo-misha', title: 'Капитан бюджета', description: 'Составить личный план накопления на выбранную цель.', reward: 15, status: 'pending', createdAt: ago(0, 9), respondedAt: null },
      { id: 'demo-challenge-sofia', groupId: 'demo-group-home', studentId: 'demo-sofia', title: 'Семейный штурман', description: 'Обсудить дома одну полезную финансовую привычку.', reward: 10, status: 'completed', createdAt: ago(4, 10), respondedAt: ago(3, 10), completedAt: ago(2, 15) }
    ];

    const rewardSuggestions = [
      { id: 'demo-suggestion-vera', studentId: 'demo-vera', title: 'Выбрать музыку на перемене', description: 'Один раз выбрать добрую песню для всего класса.', status: 'pending', createdAt: ago(0, 12), processedAt: null },
      { id: 'demo-suggestion-sofia', studentId: 'demo-sofia', title: 'Пиратская наклейка', description: 'Получить наклейку за накопленные финкоины.', status: 'approved', createdAt: ago(5, 12), processedAt: ago(4, 12), finalRewardId: 'demo-reward-notebook' }
    ];

    return {
      classes: [{
        id: 'demo-class',
        name: '7 «А» — демоэкипаж',
        students,
        transactions,
        rewards,
        requests,
        challenges,
        rewardSuggestions,
        achievements: [
          { id: 'demo-teamwork', name: 'Командный штурман', description: 'Помогать экипажу двигаться к общей цели', iconPath: 'assets/achievements/08-wheel.webp', rarity: 'rare', fincoins: 10, awarded_to: ['demo-vera'] },
          { id: 'demo-presentation', name: 'Смелый докладчик', description: 'Уверенно представить финансовый проект', iconPath: 'assets/achievements/02-compass.webp', rarity: 'common', fincoins: 5, awarded_to: ['demo-sofia'] }
        ],
        seasons: [{ id: 'demo-season', startedAt: ago(40, 9) }],
        currentSeasonId: 'demo-season',
        economyVersion: 2,
        createdAt: ago(40, 9)
      }],
      currentClassId: 'demo-class',
      currentUser: { role: 'teacher' },
      teacherProfile: {
        name: 'Марина',
        displayName: 'Марина Сергеевна',
        organization: 'Демонстрационный класс',
        avatarId: 'teacher-captain-brunette',
        avatarSrc: 'teacher-avatar-captain-brunette.webp'
      }
    };
  }

  return { create };
});
