import assert from 'node:assert/strict';

async function setup(load, ids) {
  const { Outbox } = await load('outbox.ts');
  const { dispatch } = await load('dispatch.ts');
  const events = ids.map((id) => ({ id, address: 'warehouse-demo', trackingCode: id.toUpperCase() }));
  return { outbox: new Outbox(events), dispatch };
}

export const cases = {
  async 'completed-once'(load) {
    const { outbox, dispatch } = await setup(load, ['a']);
    const sent = [];
    const notifications = { async send(address, code, id) { sent.push([address, code, id]); } };
    assert.deepEqual(await dispatch(outbox, notifications), []);
    assert.deepEqual(await dispatch(outbox, notifications), []);
    assert.deepEqual(sent, [['warehouse-demo', 'A', 'a']]);
  },
  async 'retry-after-send-failure'(load) {
    const { outbox, dispatch } = await setup(load, ['a']);
    assert.deepEqual(await dispatch(outbox, { async send() { throw Error('temporary'); } }), ['a']);
    const keys = [];
    await dispatch(outbox, { async send(_address, _code, id) { keys.push(id); } });
    assert.deepEqual(keys, ['a']);
    assert.deepEqual(outbox.pending(), []);
  },
  async 'continue-after-failure'(load) {
    const { outbox, dispatch } = await setup(load, ['a', 'b']);
    const keys = [];
    const failed = await dispatch(outbox, { async send(_address, _code, id) {
      if (id === 'a') throw Error('temporary');
      keys.push(id);
    } });
    assert.deepEqual(failed, ['a']);
    assert.deepEqual(keys, ['b']);
  },
};
