(function () {
  'use strict';

  const safe = value => typeof escapeHtml === 'function' ? escapeHtml(String(value ?? '')) : String(value ?? '');
  const categories = ['🍬 Вкусняшки', '📚 Учёба', '🎁 Призы', '⭐ Привилегии'];
  const statusText = { pending:'Ждёт ответа', accepted:'Принят', declined:'Отклонён', completed:'Выполнен', cancelled:'Отменён' };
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
          <header class="engagement-header"><span>${icon('M4 19h16M6 17 4 7l5 3 3-6 3 6 5-3-2 10H6Z')}</span><div><h2 id="challenge-manager-title">Вызовы ученикам</h2><p>Создайте задание, назначьте награду и выберите участников</p></div></header>
          <div class="engagement-layout">
            <form id="challenge-form" class="engagement-form" onsubmit="submitTeacherChallenge(event)">
              <label>Название вызова<input id="challenge-title" maxlength="80" required placeholder="Например: Финансовый детектив"></label>
              <label>Что нужно сделать<textarea id="challenge-description" maxlength="500" required rows="4" placeholder="Опишите условия и результат"></textarea></label>
              <label>Награда<div class="engagement-coin-input"><img src="Монета.webp" alt=""><input id="challenge-reward" type="number" min="0" max="100" value="10" required><span>финкоинов</span></div></label>
              <fieldset><legend><span>Кому отправить</span><button type="button" onclick="toggleAllChallengeStudents()">Выбрать всех</button></legend><div id="challenge-students" class="challenge-students"></div></fieldset>
              <button class="engagement-primary" type="submit">Бросить вызов <span>→</span></button>
            </form>
            <section class="engagement-list-panel"><div class="engagement-list-heading"><div><h3>Отправленные вызовы</h3><p>После выполнения подтвердите результат</p></div><b id="challenge-count">0</b></div><div id="challenge-list" class="engagement-list"></div></section>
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
    </article>`).join('') : '<div class="engagement-empty"><span>⚓</span><strong>Вызовов пока нет</strong><p>Создайте первый маршрут для экипажа.</p></div>';
    renderEngagementBadges();
  }

  window.toggleAllChallengeStudents = function () {
    const inputs = [...document.querySelectorAll('#challenge-students input')];
    const value = inputs.some(input => !input.checked);
    inputs.forEach(input => { input.checked = value; });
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
