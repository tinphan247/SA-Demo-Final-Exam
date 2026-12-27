const http = require('node:http');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 3001);
const INVENTORY_URL = process.env.INVENTORY_URL || 'http://localhost:3003';
const PAYMENT_URL = process.env.PAYMENT_URL || 'http://localhost:3002';
const NOTIFY_URL = process.env.NOTIFY_URL || 'http://localhost:3004';

const orders = [];
let totalRequests = 0;

function jsonLog(level, traceId, msg, extra = {}) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level, service: 'order-service', trace_id: traceId, msg, ...extra }));
}

async function postJson(url, body, traceId) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-trace-id': traceId },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

function createOrderServer() {
  return http.createServer(async (req, res) => {
    totalRequests++;
    const traceId = req.headers['x-trace-id'] || crypto.randomUUID().slice(0, 8);

    if (req.method === 'GET' && req.url === '/metrics') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      return res.end(`# TYPE http_requests_total counter\nhttp_requests_total{service="order"} ${totalRequests}\norders_created_total ${orders.length}\n`);
    }

    if (req.method === 'GET' && req.url === '/orders') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ items: orders, total: orders.length }));
    }

    if (req.method === 'POST' && req.url === '/orders') {
      let raw = '';
      for await (const ch of req) raw += ch;
      const body = JSON.parse(raw || '{}');
      const orderId = 100 + orders.length + 1;
      jsonLog('info', traceId, 'Creating order', { orderId, sku: body.sku, qty: body.qty });

      try {
        const inv = await postJson(`${INVENTORY_URL}/reserve`, { sku: body.sku || 'AO-01', qty: body.qty || 1 }, traceId);
        if (inv.status !== 200) {
          res.writeHead(409, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Out of stock', trace_id: traceId }));
        }
        const pay = await postJson(`${PAYMENT_URL}/charge`, { orderId, amount: body.amount || 350000 }, traceId);
        if (pay.status !== 200) {
          await postJson(`${INVENTORY_URL}/release`, { sku: body.sku || 'AO-01', qty: body.qty || 1 }, traceId);
          res.writeHead(402, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Payment declined, inventory released', trace_id: traceId }));
        }
        const order = { id: orderId, sku: body.sku || 'AO-01', qty: body.qty || 1, amount: body.amount || 350000, voucher_code: body.voucher_code || null, status: 'PAID', tx: pay.data.tx };
        orders.push(order);

        // Async fire-and-forget notification (Fault Isolation: notify down does not fail order)
        postJson(`${NOTIFY_URL}/notify`, { orderId, event: 'OrderPaid' }, traceId).catch(() => {
          jsonLog('warn', traceId, 'Notify unreachable (queued/ignored for fault isolation)', { orderId });
        });

        res.writeHead(201, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ order, trace_id: traceId }));
      } catch (err) {
        res.writeHead(500, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: err.message, trace_id: traceId }));
      }
    }

    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<h2>ShopMini Order Service (:3001)</h2><p>Orders: ${orders.length} · <a href="/orders">/orders</a> · <a href="/metrics">/metrics</a></p>`);
  });
}

if (require.main === module) {
  createOrderServer().listen(PORT, () => console.log(`Order Service listening on :${PORT}`));
}
module.exports = { createOrderServer };
