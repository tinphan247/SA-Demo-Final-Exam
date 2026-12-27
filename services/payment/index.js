const http = require('node:http');
const PORT = Number(process.env.PORT || 3002);

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/metrics') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end('payment_service_up 1\n');
  }
  if (req.method === 'POST' && req.url === '/charge') {
    let raw = ''; for await (const ch of req) raw += ch;
    const { orderId, amount } = JSON.parse(raw || '{}');
    if (amount <= 0) {
      res.writeHead(402, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Invalid amount' }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ status: 'PAID', orderId, tx: `tx_${Date.now().toString().slice(-4)}` }));
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'payment-service', status: 'ok' }));
}).listen(PORT, () => console.log(`Payment Service listening on :${PORT}`));
