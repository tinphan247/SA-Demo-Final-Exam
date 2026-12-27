const http = require('node:http');
const PORT = Number(process.env.PORT || 3040);

const hourlyServing = new Map([
  ['13:00', { hour: '13:00', orders: 31, revenue: 10850000 }],
  ['14:00', { hour: '14:00', orders: 42, revenue: 14700000 }],
  ['15:00', { hour: '15:00', orders: 27, revenue: 9450000 }],
]);

const UI_HTML = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><title>Kappa Analytics (:3040)</title>
<style>body{font-family:system-ui;max-width:860px;margin:20px auto;padding:0 14px;background:#f8fafc} .card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin-bottom:12px} .bars{display:flex;align-items:flex-end;gap:12px;height:110px;padding-top:20px;border-bottom:1px solid #cbd5e1} .bar{flex:1;background:#ea580c;border-radius:6px 6px 0 0;color:#fff;text-align:center;font-size:11px;padding-top:4px} table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px} th,td{border:1px solid #e2e8f0;padding:6px} button{background:#ea580c;color:#fff;border:0;padding:6px 12px;border-radius:6px;cursor:pointer;font-weight:600}</style>
</head><body>
<h2>ShopMini — Kappa Stream Analytics (:3040)</h2>
<div class="card">
  Khung giờ: <input id="hr" value="16:00" size="6"/> Tiền OrderPaid: <input id="amt" value="350000" size="9"/>
  <button onclick="pushEv()">Bắn OrderPaid vào Stream</button>
  <a href="/reports/revenue.csv" style="margin-left:10px">⬇ Tải dữ liệu thô CSV</a>
</div>
<div class="card"><b>Biểu đồ Doanh thu theo giờ (Serving View)</b><div class="bars" id="bars"></div></div>
<div class="card"><b>Bảng Dữ liệu thô</b><table id="tbl"><thead><tr><th>Giờ</th><th>Số đơn</th><th>Doanh thu</th></tr></thead><tbody></tbody></table></div>
<script>
async function pushEv(){
  await fetch('/events', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ hour:hr.value, amount:Number(amt.value) }) });
  load();
}
async function load(){
  const r = await (await fetch('/reports/revenue')).json();
  const max = Math.max(...r.items.map(x=>x.revenue), 1);
  bars.innerHTML = r.items.map(x=>\`<div class="bar" style="height:\${Math.max(18, Math.round(x.revenue/max*100))}%">\${x.hour}<br/>\${(x.revenue/1e6).toFixed(1)}tr</div>\`).join('');
  document.querySelector('#tbl tbody').innerHTML = r.items.map(x=>\`<tr><td>\${x.hour}</td><td>\${x.orders}</td><td>\${x.revenue.toLocaleString('vi-VN')}đ</td></tr>\`).join('');
}
load();
</script></body></html>`;

http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/events') {
    let raw = ''; for await (const ch of req) raw += ch;
    const { hour = '16:00', amount = 350000 } = JSON.parse(raw || '{}');
    const cur = hourlyServing.get(hour) || { hour, orders: 0, revenue: 0 };
    cur.orders += 1; cur.revenue += Number(amount);
    hourlyServing.set(hour, cur);
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, row: cur }));
  }
  if (req.method === 'GET' && req.url === '/reports/revenue') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ items: [...hourlyServing.values()] }));
  }
  if (req.method === 'GET' && req.url === '/reports/revenue.csv') {
    const csv = ['hour,orders,revenue', ...[...hourlyServing.values()].map(x => `${x.hour},${x.orders},${x.revenue}`)].join('\n');
    res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8' });
    return res.end(csv);
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(UI_HTML);
}).listen(PORT, () => console.log(`Kappa Analytics listening on http://localhost:${PORT}`));
