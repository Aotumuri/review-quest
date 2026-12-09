import assert from 'node:assert/strict';
const settings = { locale: 'ja', notifications: { push: false, weeklyDigest: true } };

export const cases = {
  async 'locale-only'(load) {
    const { applyPatch } = await load('settings-patch.ts');
    assert.deepEqual(applyPatch(settings, { locale: 'en' }), { ...settings, locale: 'en' });
  },
  async 'change-only-push'(load) {
    const { applyPatch } = await load('settings-patch.ts');
    const current = { ...settings, notifications: { ...settings.notifications, push: true } };
    assert.deepEqual(applyPatch(current, { notifications: { push: false } }), settings);
    assert.equal(current.notifications.push, true);
  },
  async 'change-only-digest'(load) {
    const { applyPatch } = await load('settings-patch.ts');
    assert.deepEqual(applyPatch(settings, { notifications: { weeklyDigest: false } }),
      { ...settings, notifications: { push: false, weeklyDigest: false } });
  },
};
