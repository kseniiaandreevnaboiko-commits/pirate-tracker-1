(function () {
  'use strict';

  const safe = value => typeof escapeHtml === 'function' ? escapeHtml(String(value ?? '')) : String(value ?? '');
  const categories = ['🍬 Вкусняшки', '📚 Учёба', '🎁 Призы', '⭐ Привилегии'];
  const statusText = { pending:'Ждёт ответа', accepted:'Принят', declined:'Отклонён', completed:'Выполнен', cancelled:'Отменён' };
  const challengeTemplates = [
    { icon:'🔎', title:'Финансовый детектив', description:'Найди три необязательные траты и предложи для каждой более выгодную замену.', reward:15 },
    { icon:'🎯', title:'Цена цели', description:'Выбери финансовую цель и составь понятный план накопления: нужная сумма, срок и шаги.', reward:20 },
    { icon:'🪙', title:'Копилка недели', description:'Откладывай небольшую сумму пять дней подряд и запиши, от какой траты удалось отказаться.', reward:15 },
    { icon:'🛒', title:'Умный покупатель', description:'Сравни цену одного товара в трёх местах и объясни, какой вариант действительно выгоднее.', reward:10 },
    { icon:'🧭', title:'Семейный штурман', description:'Обсуди дома одну полезную финансовую привычку и расскажи, как её можно применять.', reward:10 },
    { icon:'📣', title:'Реклама под лупой', description:'Найди рекламный приём и объясни, как он подталкивает человека к покупке.', reward:15 },
    { icon:'📊', title:'Месяц финансового капитана', description:'В течение месяца веди учёт своих доходов и расходов. В конце сгруппируй траты, найди три главных вывода и предложи личное финансовое правило на следующий месяц.', reward:80, mission:true, duration:'30 дней' },
    { icon:'🚀', title:'Накопи на большую цель', description:'Выбери реальную цель, узнай её стоимость, рассчитай срок и сумму регулярного пополнения. Отмечай прогресс каждую неделю и представь итоговый маршрут накопления.', reward:70, mission:true, duration:'3–4 недели' },
    { icon:'🏪', title:'Создай свой мини-бизнес', description:'Придумай полезный продукт или услугу, определи покупателей, рассчитай расходы, цену и возможную прибыль. Подготовь короткую презентацию проекта.', reward:100, mission:true, duration:'2 недели' },
    { icon:'🛟', title:'Антикризисный план', description:'Составь бюджет для ситуации, в которой семейный доход неожиданно уменьшился на 25%. Определи обязательные расходы, возможную экономию и резервный план.', reward:60, mission:true, duration:'1 неделя' },
    { icon:'🏫', title:'Финансовый проект для школы', description:'Предложи, как разумно использовать условный бюджет 20 000 рублей для улучшения класса или школы. Подготовь смету, аргументы и ожидаемую пользу.', reward:80, mission:true, duration:'2 недели' },
    { icon:'🤝', title:'Благотворительная экспедиция', description:'Придумай полезную акцию, определи цель сбора, составь бюджет, план продвижения и прозрачный итоговый отчёт.', reward:90, mission:true, duration:'3 недели' }
  ];
  let preferredStudentId = '';

  function currentClass() { return typeof getCurrentClass === 'function' ? getCurrentClass() : null; }
  function studentName(cls, id) { return cls?.students?.find(student => student.id === id)?.name || 'Ученик'; }
  function makeId(prefix) { return typeof generateId === 'function' ? generateId(prefix) : `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`; }
  function icon(path) { return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`; }

  function ensureModals() {
    if (document.getElementById('modal-challenges-manager')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="modal-challenges-manager" class="modal-overlay engagement-overlay" onclick="closeModalOverlay(event)">
        <section class="engagement-dialog challenge-dialog" role="dialog" aria-modal="true" aria-labelledby="challenge-manager-title">
          <button class="engagement-close" type="button" onclick="closeModal('modal-challenges-manager')" aria-label="Закрыть">×</button>
          <header class="engagement-header"><span>${icon('M4 19h16M6 17 4 7l5 3 3-6 3 6 5-3-2 10H6Z')}</span><div><small>КАПИТАНСКИЙ ЖУРНАЛ</small><h2 id="challenge-manager-title">Новый вызов экипажу</h2><p>Задайте цель, выберите участников и назначьте награду</p></div></header>
          <section id="challenge-template-picker" class="challenge-template-picker" hidden>
            <header><div><small>БИБЛИОТЕКА ЗАДАНИЙ</small><h3>Выберите готовый вызов</h3><p>Нажмите на карточку — условия и награда появятся в форме автоматически</p></div><button type="button" onclick="toggleChallengeTemplatePicker(false)" aria-label="Закрыть каталог">×</button></header>
            <div class="challenge-template-catalog">
              <section><div class="challenge-template-group-title"><span>🚀</span><div><strong>Большие миссии</strong><small>Проекты на неделю или месяц · награда 60–100</small></div></div><div class="challenge-template-grid">${challengeTemplates.map((item,index)=>({item,index})).filter(({item})=>item.mission).map(({item,index})=>`<button type="button" data-template-index="${index}" class="mission" onclick="applyChallengeTemplate(${index})"><span>${item.icon}</span><div><strong>${item.title}</strong><p>${item.description}</p><small>${item.duration} · ${item.reward} финкоинов</small></div><b>→</b></button>`).join('')}</div></section>
              <section><div class="challenge-template-group-title"><span>⚡</span><div><strong>Быстрые вызовы</strong><small>Небольшие задания для одного урока или недели</small></div></div><div class="challenge-template-grid quick">${challengeTemplates.map((item,index)=>({item,index})).filter(({item})=>!item.mission).map(({item,index})=>`<button type="button" data-template-index="${index}" onclick="applyChallengeTemplate(${index})"><span>${item.icon}</span><div><strong>${item.title}</strong><p>${item.description}</p><small>${item.reward} финкоинов</small></div><b>→</b></button>`).join('')}</div></section>
            </div>
          </section>
          <div class="engagement-layout">
            <form id="challenge-form" class="engagement-form" onsubmit="submitTeacherChallenge(event)">
              <button class="challenge-template-trigger" type="button" onclick="toggleChallengeTemplatePicker(true)"><span>💡</span><div><strong>Выбрать готовый вызов</strong><small>12 идей: большие миссии и быстрые задания</small></div><b>Открыть каталог&nbsp; →</b></button>
              <div class="challenge-form-heading"><span>1</span><div><strong>Условия вызова</strong><small>Что нужно сделать и сколько финкоинов получит ученик</small></div></div>
              <div class="challenge-form-top"><label>Название<input id="challenge-title" maxlength="80" required placeholder="Финансовый детектив"></label><label>Награда<div class="engagement-coin-input"><img src="Монета.webp" alt=""><input id="challenge-reward" type="number" min="0" max="100" value="10" required><span>финкоинов</span></div></label></div>
              <label>Описание задания<textarea id="challenge-description" maxlength="500" required rows="3" placeholder="Коротко опишите условия и ожидаемый результат"></textarea></label>
              <fieldset><legend><span><i>2</i><b>Выберите участников</b></span><button type="button" onclick="toggleAllChallengeStudents()">Выбрать всех</button></legend><div id="challenge-students" class="challenge-students"></div></fieldset>
              <button class="engagement-primary" type="submit"><span class="challenge-submit-icon">⚓</span><span>Отправить вызов</span><b>→</b></button>
            </form>
            <section class="engagement-list-panel"><div class="engagement-list-heading"><div><small>ИСТОРИЯ</small><h3>Отправленные вызовы</h3><p>Подтверждайте выполнение и следите за ответами</p></div><b id="challenge-count">0</b></div><div id="challenge-list" class="engagement-list"></div></section>
          </div>
        </section>
      </div>
      <div id="modal-reward-suggestions" class="modal-overlay engagement-overlay" onclick="closeModalOverlay(event)">
        <section class="engagement-dialog suggestion-dialog" role="dialog" aria-modal="true" aria-labelledby="suggestions-title">
          <button class="engagement-close" type="button" onclick="closeModal('modal-reward-suggestions')" aria-label="Закрыть">×</button>
          <header class="engagement-header suggestion"><span>${icon('M4 10h16v11H4V10Zm-2-4h20v4H2V6Zm10 0v15M12 6H8a2 2 0 1 1 2-2c0 1 2 2 2 2Zm0 0h4a2 2 0 1 0-2-2c0 1-2 2-2 2Z')}</span><div><h2 id="suggestions-title">Идеи наград от учеников</h2><p>Рассмотрите предложения и добавьте лучшие в магазин</p></div></header>
          <div id="reward-suggestions-list" class="suggestions-list"></div>
        </section>
      </div>`);
  }

  function renderChallengeStudents(cls) {
    const box = document.getElementById('challenge-students');
    if (!box) return;
    box.innerHTML = cls?.students?.length ? cls.students.map(student => `<label class="challenge-student-option"><input type="checkbox" value="${safe(student.id)}" ${preferredStudentId === student.id ? 'checked' : ''}><span>${typeof renderStudentAvatar === 'function' ? renderStudentAvatar(student, 'challenge-student-avatar') : ''}<b>${safe(student.name)}</b><i>✓</i></span></label>`).join('') : '<p class="engagement-empty">Сначала добавьте учеников в класс.</p>';
  }

  function renderChallenges() {
    const cls = currentClass();
    renderChallengeStudents(cls);
    const list = document.getElementById('challenge-list');
    if (!list) return;
    const challenges = [...(cls?.challenges || [])].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    document.getElementById('challenge-count').textContent = challenges.length;
    list.innerHTML = challenges.length ? challenges.map(item => `<article class="engagement-item status-${item.status}">
      <div class="engagement-item-top"><span class="engagement-status">${statusText[item.status] || item.status}</span><b><img src="Монета.webp" alt=""> +${Number(item.reward || 0)}</b></div>
      <h4>${safe(item.title)}</h4><p>${safe(item.description)}</p><small>${safe(studentName(cls, item.studentId))}</small>
      ${item.status === 'accepted' ? `<button class="challenge-complete" onclick="completeTeacherChallenge('${item.id}')">Подтвердить выполнение и начислить</button>` : ''}
      ${['pending','accepted'].includes(item.status) ? `<button class="challenge-cancel" onclick="cancelTeacherChallenge('${item.id}')">Отменить вызов</button>` : ''}
    </article>`).join('') : `<div class="engagement-empty challenge-empty"><span class="challenge-empty-compass">${icon('M12 2v3m0 14v3M2 12h3m14 0h3m-4.9-7.1-2.1 2.1M7 17l-2.1 2.1m12.2 0L15 17M7 7 4.9 4.9M12 8l2.8 3.2L12 16l-2.8-4.8L12 8Z')}</span><small>ЖУРНАЛ ЧИСТ</small><strong>Здесь появятся вызовы</strong><p>Заполните форму — первый маршрут<br>отправится выбранным ученикам.</p><i></i></div>`;
    renderEngagementBadges();
  }

  window.toggleAllChallengeStudents = function () {
    const inputs = [...document.querySelectorAll('#challenge-students input')];
    const value = inputs.some(input => !input.checked);
    inputs.forEach(input => { input.checked = value; });
  };

  window.toggleChallengeTemplatePicker = function (open) {
    const picker = document.getElementById('challenge-template-picker');
    if (!picker) return;
    picker.hidden = open === undefined ? !picker.hidden : !open;
    if (!picker.hidden) picker.querySelector('.challenge-template-grid button')?.focus();
  };

  window.applyChallengeTemplate = function (index) {
    const template = challengeTemplates[index];
    if (!template) return;
    document.getElementById('challenge-title').value = template.title;
    document.getElementById('challenge-description').value = template.description;
    document.getElementById('challenge-reward').value = template.reward;
    document.querySelectorAll('.challenge-template-grid button').forEach(button => button.classList.toggle('selected', Number(button.dataset.templateIndex) === index));
    window.toggleChallengeTemplatePicker(false);
    document.querySelector('.challenge-template-trigger strong').textContent = template.title;
    document.querySelector('.challenge-template-trigger small').textContent = `${template.mission ? `Большая миссия · ${template.duration}` : 'Быстрый вызов'} · награда ${template.reward} финкоинов`;
    window.PirateSound?.play('click');
  };

  window.openChallengesManager = function (studentId = '') {
    ensureModals(); preferredStudentId = studentId;
    renderChallenges(); openModal('modal-challenges-manager');
    setTimeout(() => document.getElementById('challenge-title')?.focus(), 80);
  };

  window.submitTeacherChallenge = async function (event) {
    event.preventDefault();
    const cls = currentClass();
    const title = document.getElementById('challenge-title').value.trim();
    const description = document.getElementById('challenge-description').value.trim();
    const reward = Number(document.getElementById('challenge-reward').value);
    const studentIds = [...document.querySelectorAll('#challenge-students input:checked')].map(input => input.value);
    if (!cls || !studentIds.length) { showToast('Выберите хотя бы одного ученика.'); return; }
    try {
      if (window.SecureData) await window.SecureData.createChallenges(cls.id, {title, description, reward, studentIds});
      else {
        const groupId = makeId('challenge_group');
        cls.challenges ||= [];
        studentIds.forEach(studentId => cls.challenges.push({ id:makeId('challenge'), groupId, studentId, title, description, reward, status:'pending', createdAt:new Date().toISOString() }));
        saveData();
      }
      event.target.reset(); document.getElementById('challenge-reward').value = 10; preferredStudentId = '';
      renderChallenges(); window.PirateSound?.play('success'); showToast(`Вызов отправлен: ${studentIds.length} уч.`);
    } catch (error) { showToast(error.message); }
  };

  window.completeTeacherChallenge = async function (challengeId) {
    const cls = currentClass(); const challenge = cls?.challenges?.find(item => item.id === challengeId);
    if (!challenge) return;
    try {
      if (window.SecureData) await window.SecureData.completeChallenge(cls.id, challengeId);
      else {
        const student = cls.students.find(item => item.id === challenge.studentId);
        challenge.status = 'completed'; challenge.completedAt = new Date().toISOString();
        if (student && Number(challenge.reward) > 0) window.PirateEconomy?.applyTransaction(student, cls, {id:makeId('txn'), balanceDelta:Number(challenge.reward), lifetimeDelta:Number(challenge.reward), category:'challenge_reward', description:`Вызов выполнен: ${challenge.title}`, timestamp:new Date().toISOString()});
        saveData();
      }
      renderChallenges(); window.PirateSound?.play('reward'); showToast('Выполнение подтверждено, награда начислена.');
    } catch (error) { showToast(error.message); }
  };

  window.cancelTeacherChallenge = async function (challengeId) {
    const cls = currentClass(); const challenge = cls?.challenges?.find(item => item.id === challengeId);
    if (!challenge) return;
    try {
      if (window.SecureData) await window.SecureData.cancelChallenge(cls.id, challengeId);
      else { challenge.status = 'cancelled'; challenge.cancelledAt = new Date().toISOString(); saveData(); }
      renderChallenges(); showToast('Вызов отменён.');
    } catch (error) { showToast(error.message); }
  };

  function renderSuggestions() {
    const cls = currentClass(); const list = document.getElementById('reward-suggestions-list');
    if (!list) return;
    const items = [...(cls?.rewardSuggestions || [])].sort((a,b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1) || new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    list.innerHTML = items.length ? items.map(item => `<article class="suggestion-card status-${item.status}">
      <header><span>${item.status === 'approved' ? '✓' : item.status === 'rejected' ? '×' : '💡'}</span><div><h3>${safe(item.title)}</h3><small>${safe(studentName(cls, item.studentId))}</small></div><b>${item.status === 'pending' ? 'Новая идея' : item.status === 'approved' ? 'Добавлена' : 'Отклонена'}</b></header>
      <p>${safe(item.description)}</p>
      ${item.status === 'pending' ? `<div class="suggestion-decision"><label>Цена<div class="engagement-coin-input"><img src="Монета.webp" alt=""><input id="suggestion-price-${item.id}" type="number" min="1" max="100000" value="25"></div></label><label>Категория<select id="suggestion-category-${item.id}">${categories.map(category => `<option value="${safe(category)}">${safe(category)}</option>`).join('')}</select></label><label>Лимит<input id="suggestion-limit-${item.id}" type="number" min="0" value="0"></label><div><button onclick="rejectStudentRewardSuggestion('${item.id}')">Отклонить</button><button onclick="approveStudentRewardSuggestion('${item.id}')">Добавить в магазин</button></div></div>` : item.rejectionReason ? `<blockquote>${safe(item.rejectionReason)}</blockquote>` : ''}
    </article>`).join('') : '<div class="engagement-empty"><span>💡</span><strong>Новых идей пока нет</strong><p>Ученики смогут предложить награду из своего кабинета.</p></div>';
    renderEngagementBadges();
  }

  window.openRewardSuggestions = function () { ensureModals(); renderSuggestions(); openModal('modal-reward-suggestions'); };
  window.approveStudentRewardSuggestion = async function (suggestionId) {
    const cls = currentClass(); const item = cls?.rewardSuggestions?.find(entry => entry.id === suggestionId); if (!item) return;
    const price = Number(document.getElementById(`suggestion-price-${suggestionId}`).value);
    const category = document.getElementById(`suggestion-category-${suggestionId}`).value;
    const limit = Number(document.getElementById(`suggestion-limit-${suggestionId}`).value || 0);
    try {
      if (window.SecureData) await window.SecureData.approveRewardSuggestion(cls.id, suggestionId, {price, category, limit});
      else {
        const rewardId = makeId('reward'); cls.rewards ||= []; cls.rewards.push({id:rewardId,name:item.title,category,price,limit,createdAt:new Date().toISOString()});
        Object.assign(item,{status:'approved',finalRewardId:rewardId,processedAt:new Date().toISOString()}); saveData();
      }
      renderSuggestions(); window.PirateSound?.play('reward'); showToast('Идея одобрена и добавлена в магазин.');
    } catch (error) { showToast(error.message); }
  };
  window.rejectStudentRewardSuggestion = async function (suggestionId) {
    const cls = currentClass(); const item = cls?.rewardSuggestions?.find(entry => entry.id === suggestionId); if (!item) return;
    const reason = window.prompt('Комментарий ученику (необязательно):', '') ?? null; if (reason === null) return;
    try {
      if (window.SecureData) await window.SecureData.rejectRewardSuggestion(cls.id, suggestionId, reason);
      else { Object.assign(item,{status:'rejected',rejectionReason:reason || null,processedAt:new Date().toISOString()}); saveData(); }
      renderSuggestions(); showToast('Идея отклонена.');
    } catch (error) { showToast(error.message); }
  };

  window.renderEngagementBadges = function () {
    const cls = currentClass();
    const challengeCount = (cls?.challenges || []).filter(item => item.status === 'accepted').length;
    const suggestionCount = (cls?.rewardSuggestions || []).filter(item => item.status === 'pending').length;
    [['challenges-badge',challengeCount],['suggestions-badge',suggestionCount]].forEach(([id,count]) => { const badge=document.getElementById(id); if (badge) { badge.textContent=count; badge.style.display=count?'inline-flex':'none'; } });
  };

  ensureModals();
  window.addEventListener('pirate-data-synced', () => { renderEngagementBadges(); if (document.getElementById('modal-challenges-manager')?.classList.contains('active')) renderChallenges(); if (document.getElementById('modal-reward-suggestions')?.classList.contains('active')) renderSuggestions(); });
})();
