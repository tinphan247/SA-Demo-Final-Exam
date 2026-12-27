const http = require('node:http');
const PORT = Number(process.env.PORT || 3003);
const stock = { 'AO-01': 100, 'QUAN-02': 50 };

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/metrics') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end(`inventory_stock{sku="AO-01"} ${stock['AO-01']}\n`);
  }
  if (req.method === 'POST' && req.url === '/reserve') {
    let raw = ''; for await (const ch of req) raw += ch;
    const { sku = 'AO-01', qty = 1 } = JSON.parse(raw || '{}');
    if ((stock[sku] || 0) < qty) {
      res.writeHead(409, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Out of stock' }));
    }
    stock[sku] -= qty;
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ reserved: qty, remaining: stock[sku] }));
  }
  if (req.method === 'POST' && req.url === '/release') {
    let raw = ''; for await (const ch of req) raw += ch;
    const { sku = 'AO-01', qty = 1 } = JSON.parse(raw || '{}');
    stock[sku] = (stock[sku] || 0) + qty;
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ released: qty, remaining: stock[sku] }));
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'inventory-service', stock }));
}).listen(PORT, () => console.log(`Inventory Service listening on :${PORT}`));
