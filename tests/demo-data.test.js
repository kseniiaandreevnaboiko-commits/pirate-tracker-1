const test = require('node:test');
const assert = require('node:assert/strict');
const { create } = require('../demo-data.js');

test('demo dataset is complete and internally consistent', () => {
  const data = create();
  assert.equal(data.currentUser.role, 'teacher');
  assert.equal(data.currentClassId, 'demo-class');
  assert.equal(data.classes.length, 1);

  const cls = data.classes[0];
  assert.ok(cls.students.length >= 6);
  assert.ok(cls.transactions.length >= 12);
  assert.ok(cls.rewards.length >= 4);
  assert.ok(cls.requests.some(request => request.status === 'pending'));

  const studentIds = new Set(cls.students.map(student => student.id));
  const rewardIds = new Set(cls.rewards.map(reward => reward.id));
  cls.transactions.forEach(transaction => assert.ok(studentIds.has(transaction.student_id)));
  cls.requests.forEach(request => {
    assert.ok(studentIds.has(request.student_id));
    assert.ok(rewardIds.has(request.reward_id));
  });
});

test('each guest entry receives a fresh demo dataset', () => {
  const first = create();
  first.classes[0].students[0].balance = 0;
  first.classes[0].requests.length = 0;

  const second = create();
  assert.equal(second.classes[0].students[0].balance, 135);
  assert.ok(second.classes[0].requests.length > 0);
});
