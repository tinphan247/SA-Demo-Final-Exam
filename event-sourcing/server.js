const http = require('node:http');
const { apply } = require('./replay');

const PORT = Number(process.env.PORT || 3020);
const eventStore = [
  { stream_id: 'order-101', version: 1, type: 'OrderCreated', payload: { customer: 'Nguyễn An' }, ts: '14:00:05' },
  { stream_id: 'order-101', version: 2, type: 'ItemAdded', payload: { sku: 'AO-01', amount: 350000 }, ts: '14:00:10' },
  { stream_id: 'order-101', version: 3, type: 'OrderPaid', payload: { tx: 'tx_991' }, ts: '14:02:11' },
];
const readModel = new Map();
function rebuildReadModel() {
  readModel.clear();
  for (const ev of eventStore) {
    const cur = readModel.get(ev.stream_id) || {};
    readModel.set(ev.stream_id, { ...apply(cur, ev), updated_at: ev.ts });
  }
}
rebuildReadModel();

const UI_HTML = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><title>Event Sourcing + CQRS (:3020)</title>
<style>body{font-family:system-ui;max-width:900px;margin:20px auto;padding:0 14px;background:#f8fafc} .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px} .card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:14px} table{width:100%;border-collapse:collapse;font-size:13px} th,td{border:1px solid #e2e8f0;padding:6px;text-align:left} button{background:#7c3aed;color:#fff;border:0;padding:6px 12px;border-radius:6px;cursor:pointer;font-weight:600}</style>
</head><body>
<h2>ShopMini — Event Sourcing &amp; CQRS (:3020)</h2>
<div class="grid">
  <div class="card"><h3>Write Side (Append Event)</h3>
    Mã đơn: <input id="sid" value="order-102" size="10"/> Số tiền: <input id="amt" value="520000" size="8"/>
    <button onclick="createOrder()">Tạo &amp; Thanh toán</button>
    <p><small>Chỉ INSERT vào Event Store, Projector tự đồng bộ Read Model.</small></p>
  </div>
  <div class="card"><h3>Read Side (CQRS Query /orders)</h3>
    <button onclick="loadOrders()">Làm mới Danh sách</button> <button onclick="replay()" style="background:#059669">Replay Read Model</button>
    <table id="tbl" style="margin-top:8px"><thead><tr><th>Stream</th><th>Ver</th><th>Status</th><th>Total</th></tr></thead><tbody></tbody></table>
  </div>
</div>
<script>
async function createOrder(){
  const stream_id = document.getElementById('sid').value;
  const amount = Number(document.getElementById('amt').value);
  await fetch('/commands/create-and-pay', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ stream_id, amount }) });
  loadOrders();
}
async function replay(){ await fetch('/replay', { method:'POST' }); loadOrders(); }
async function loadOrders(){
  const r = await (await fetch('/orders')).json();
  document.querySelector('#tbl tbody').innerHTML = r.items.map(x=>\`<tr><td>\${x.order_id}</td><td>v\${x.version}</td><td><b>\${x.status}</b></td><td>\${x.total.toLocaleString('vi-VN')}đ</td></tr>\`).join('');
}
loadOrders();
</script></body></html>`;

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/orders') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ items: [...readModel.values()], eventsCount: eventStore.length }));
  }
  if (req.method === 'POST' && req.url === '/replay') {
    rebuildReadModel();
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ rebuilt: true, items: readModel.size }));
  }
  if (req.method === 'POST' && req.url === '/commands/create-and-pay') {
    let raw = ''; for await (const ch of req) raw += ch;
    const { stream_id = `order-${100 + readModel.size + 1}`, amount = 350000 } = JSON.parse(raw || '{}');
    const ts = new Date().toTimeString().slice(0, 8);
    eventStore.push(
      { stream_id, version: 1, type: 'OrderCreated', payload: { customer: 'Khách mới' }, ts },
      { stream_id, version: 2, type: 'ItemAdded', payload: { sku: 'AO-01', amount }, ts },
      { stream_id, version: 3, type: 'OrderPaid', payload: { tx: 'tx_' + Date.now().toString().slice(-4) }, ts }
    );
    rebuildReadModel();
    res.writeHead(201, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, stream_id }));
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(UI_HTML);
}).listen(PORT, () => console.log(`Event Sourcing Server listening on http://localhost:${PORT}`));
