const fs = require('node:fs');
const path = require('node:path');

const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'content/products.json'), 'utf8'));
const outDir = path.join(__dirname, 'out');
fs.mkdirSync(path.join(outDir, 'products'), { recursive: true });

const indexHtml = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><title>ShopMini JAMstack (Static CDN)</title>
<style>body{font-family:system-ui;max-width:760px;margin:24px auto;padding:0 16px} .card{border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin:10px 0}</style></head>
<body><h1>ShopMini — Trang chủ tĩnh (JAMstack SSG)</h1><p>Build sẵn HTML từ Headless CMS lúc ${new Date().toISOString()}</p>
${products.map(p => `<div class="card"><b>${p.name}</b> — ${p.price.toLocaleString('vi-VN')}đ<p>${p.desc}</p><a href="products/${p.slug}.html">Xem chi tiết →</a></div>`).join('')}
</body></html>`;

fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml);
for (const p of products) {
  const detail = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><title>${p.name}</title></head>
  <body style="font-family:system-ui;max-width:680px;margin:24px auto"><h1>${p.name}</h1><p>Giá: <b>${p.price.toLocaleString('vi-VN')}đ</b></p><p>${p.desc}</p><a href="../index.html">← Quay lại</a></body></html>`;
  fs.writeFileSync(path.join(outDir, 'products', `${p.slug}.html`), detail);
}
console.log('JAMstack static build complete -> jamstack/out/ (' + (products.length + 1) + ' HTML files)');
