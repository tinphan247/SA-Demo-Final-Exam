const http = require('node:http');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 3030);
const seenKeys = new Set();
const topicEvents = [];
const dlq = [];
let consumerOffset = 0;

function processConsumers(ev) {
  // Mô phỏng nếu email chứa "fail" -> Consumer lỗi và đẩy vào DLQ sau retry
  if (String(ev.email || '').includes('fail')) {
    dlq.push({ ...ev, error: 'SMTP Connection Timeout (retried x3)', ts: new Date().toISOString() });
  }
  consumerOffset++;
}

const UI_HTML = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><title>Event-Driven EDA (:3030)</title>
<style>body{font-family:system-ui;max-width:860px;margin:20px auto;padding:0 14px;background:#f8fafc} .card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin-bottom:12px} button{background:#059669;color:#fff;border:0;padding:6px 12px;border-radius:6px;cursor:pointer;font-weight:600}</style>
</head><body>
<h2>ShopMini — Event-Driven Architecture (:3030)</h2>
<div class="card">
  SKU: <input id="sku" value="AO-01" size="8"/> Qty: <input id="qty" value="2" size="4"/> Key: <input id="key" value="idem_77" size="8"/> Email: <input id="mail" value="an@shopmini.vn" size="15"/>
  <button onclick="send()">Gửi đơn (202 Accepted)</button>
  <button onclick="sendBad()" style="background:#dc2626">Thử gửi qty=-5 (400)</button>
  <pre id="out" style="background:#0f172a;color:#e2e8f0;padding:10px;border-radius:8px;margin-top:10px"></pre>
</div>
<div class="card"><b>Kafka Lag &amp; DLQ Monitor:</b> <span id="stat"></span></div>
<script>
async function send(){
  const r = await fetch('/orders', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ sku:sku.value, qty:Number(qty.value), idempotency_key:key.value, email:mail.value }) });
  out.textContent = 'HTTP ' + r.status + '\\n' + await r.text(); loadStat();
}
async function sendBad(){ qty.value = -5; await send(); }
async function loadStat(){
  const l = await (await fetch('/lag')).json();
  stat.textContent = 'Published: ' + l.total + ' | Lag: ' + l.lag + ' | DLQ: ' + l.dlq_count;
}
loadStat();
</script></body></html>`;

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/lag') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ group: 'notify-group', total: topicEvents.length, offset: consumerOffset, lag: topicEvents.length - consumerOffset, dlq_count: dlq.length }));
  }
  if (req.method === 'GET' && req.url === '/dlq') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ items: dlq }));
  }
  if (req.method === 'GET' && req.url === '/metrics') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end(`kafka_consumergroup_lag{group="notify-group"} ${topicEvents.length - consumerOffset}\nkafka_dlq_messages_total ${dlq.length}\n`);
  }
  if (req.method === 'POST' && req.url === '/orders') {
    let raw = ''; for await (const ch of req) raw += ch;
    const b = JSON.parse(raw || '{}');
    if (!b.sku || typeof b.qty !== 'number' || b.qty <= 0) {
      res.writeHead(400, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Schema Validation Failed: qty must be > 0' }));
    }
    if (b.idempotency_key && seenKeys.has(b.idempotency_key)) {
      res.writeHead(409, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Duplicate idempotency_key', key: b.idempotency_key }));
    }
    if (b.idempotency_key) seenKeys.add(b.idempotency_key);
    const ev = { event_id: 'ev_' + crypto.randomUUID().slice(0, 6), trace_id: crypto.randomUUID().slice(0, 8), type: 'OrderCreated', ...b };
    topicEvents.push(ev);
    processConsumers(ev);
    res.writeHead(202, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ status: 'Accepted (queued to Kafka)', event: ev }));
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(UI_HTML);
}).listen(PORT, () => console.log(`EDA Server listening on http://localhost:${PORT}`));
