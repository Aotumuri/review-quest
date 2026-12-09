import assert from 'node:assert/strict';

function setup(record) {
  let current = record;
  let writes = 0;
  return {
    read: () => current,
    write(_id, value) { writes++; current = value; },
    writes: () => writes,
  };
}

export const cases = {
  async 'explicit-v1-update'(load) {
    const { readSettings, updateLanguage } = await load('settings-repository.ts');
    const store = setup({ version: 1, language: 'ja', summaryEnabled: true });
    updateLanguage(store, 'account', 'en');
    assert.deepEqual(readSettings(store, 'account'), { language: 'en', summaryEnabled: true });
    assert.deepEqual(store.read(), { version: 2, options: { language: 'en', summaryEnabled: true } });
  },
  async 'read-v1-without-write'(load) {
    const { readSettings } = await load('settings-repository.ts');
    const original = { version: 1, language: 'ja', summaryEnabled: true };
    const store = setup(original);
    assert.deepEqual(readSettings(store, 'account'), { language: 'ja', summaryEnabled: true });
    assert.equal(store.writes(), 0);
    assert.deepEqual(store.read(), original);
  },
  async 'unsupported-record-is-preserved'(load) {
    const { updateLanguage } = await load('settings-repository.ts');
    const original = { version: 3, preferredLanguages: ['ja', 'es'] };
    const store = setup(original);
    assert.throws(() => updateLanguage(store, 'account', 'en'), /unsupported settings version/);
    assert.equal(store.writes(), 0);
    assert.deepEqual(store.read(), original);
  },
};
