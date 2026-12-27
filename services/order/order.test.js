const test = require('node:test');
const assert = require('node:assert/strict');
const { createOrderServer } = require('./index');

test('Order Server khởi tạo được & trả /orders rỗng ban đầu', async () => {
  const srv = createOrderServer();
  await new Promise(r => srv.listen(0, r));
  const { port } = srv.address();
  const res = await fetch(`http://localhost:${port}/orders`);
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.deepEqual(data.items, []);
  srv.close();
});
