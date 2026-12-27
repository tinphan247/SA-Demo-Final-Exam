const http = require('node:http');
const PORT = Number(process.env.PORT || 3004);
const logs = [];

http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/notify') {
    let raw = ''; for await (const ch of req) raw += ch;
    const payload = JSON.parse(raw || '{}');
    logs.push({ ts: new Date().toISOString(), ...payload });
    res.writeHead(202, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ queued: true }));
  }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'notify-service', sent: logs.length, logs: logs.slice(-10) }));
}).listen(PORT, () => console.log(`Notify Service listening on :${PORT}`));
