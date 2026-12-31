import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

async function startShop(t, database = ':memory:') {
  const server = spawn(process.execPath, ['server.js'], {
    env: {...process.env, PORT: '14310', DB_PATH: database},
    stdio: ['ignore', 'pipe', 'inherit']
  });
  t.after(() => server.kill());
  const [message] = await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => { throw new Error('Server failed to start'); })
  ]);
  assert.match(message.toString(), /14310/);
  return (path = '', data) => fetch('http://localhost:14310/api/orders' + path,
    data && {method: 'POST', body: JSON.stringify(data)});
}

const order = {customer: 'Test', phone: '0900000000', service: 'wash_dry', weight: 5};

test('discount starts at exactly 5 kg', async (t) => {
  const request = await startShop(t);
  for (const [weight, total] of [[4.9, 98000], [5, 90000], [5.1, 91800]]) {
    const response = await request('', {...order, weight});
    assert.equal(response.status, 201);
    assert.equal((await response.json()).total, total);
  }
});
