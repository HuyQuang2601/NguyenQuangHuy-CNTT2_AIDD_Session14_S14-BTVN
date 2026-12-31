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

test('express pricing, pickup, persistence and legacy defaults', async (t) => {
  const request = await startShop(t);
  const initial = await (await request()).json();
  assert.ok(initial.every(row => row.express === false));
  assert.equal(initial.find(row => row.id === 4).total, 100000);

  for (const [service, weight, express, total] of [
    ['wash_dry', 3, true, 78000],
    ['wash_dry', 5, true, 117000],
    ['wash', 5, true, 87750],
    ['wash_iron', 5, true, 175500],
    ['wash_dry', 5, false, 90000],
    ['wash_dry', 3, undefined, 60000]
  ]) {
    const response = await request('', {...order, service, weight, express});
    assert.equal(response.status, 201);
    const saved = await response.json();
    assert.equal(saved.total, total);
    assert.equal(saved.express, express ?? false);
    const days = (Date.parse(saved.pickupDate) - Date.parse(saved.receivedDate)) / 86400000;
    assert.equal(days, express ? 0 : 2);
    assert.deepEqual((await (await request()).json())[0], saved);
    const moved = await request('/' + saved.id + '/status', {status: 'washing'});
    assert.deepEqual(await moved.json(), {...saved, status: 'washing'});
  }
  assert.equal((await request('', {...order, express: 'false'})).status, 400);
});
