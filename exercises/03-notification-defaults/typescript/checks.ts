import assert from 'node:assert/strict';
export const cases = {
  async defaults(load) {
    const { effectiveNotifications } = await load('preferences.ts');
    assert.equal(effectiveNotifications('free', undefined), false);
    assert.equal(effectiveNotifications('team', undefined), true);
    assert.equal(effectiveNotifications('free', true), true);
  },
  async 'explicit-off'(load) {
    const { effectiveNotifications } = await load('preferences.ts');
    assert.equal(effectiveNotifications('team', false), false);
  },
};
