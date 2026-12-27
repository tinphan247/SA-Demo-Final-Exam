const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const apps = [
  { name: 'App Shell', port: 3010, file: path.join(__dirname, 'shell/index.html') },
  { name: 'MFE Catalog', port: 3011, file: path.join(__dirname, 'catalog/index.html') },
  { name: 'MFE Cart', port: 3012, file: path.join(__dirname, 'cart/index.html') },
];

apps.forEach(a => {
  http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(fs.readFileSync(a.file, 'utf8'));
  }).listen(a.port, () => console.log(`${a.name} listening on http://localhost:${a.port}`));
});
