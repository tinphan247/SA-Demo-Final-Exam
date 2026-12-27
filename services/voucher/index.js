const http = require('node:http');
const PORT = Number(process.env.PORT || 3005);

const VOUCHERS = {
  'GIAM20': { percent: 20, active: true },
  'FREESHIP': { percent: 10, active: true },
  'EXPIRED': { percent: 50, active: false },
};

function applyVoucher(code, amount) {
  const v = VOUCHERS[String(code || '').toUpperCase()];
  if (!v || !v.active) return { valid: false, discount: 0, finalAmount: amount };
  const discount = Math.round((amount * v.percent) / 100);
  return { valid: true, percent: v.percent, discount, finalAmount: Math.max(0, amount - discount) };
}

if (require.main === module) {
  http.createServer((req, res) => {
    const u = new URL(req.url, 'http://localhost');
    if (u.pathname === '/vouchers/check') {
      const result = applyVoucher(u.searchParams.get('code'), Number(u.searchParams.get('amount') || 350000));
      res.writeHead(result.valid ? 200 : 404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(result));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: 'voucher-service', codes: Object.keys(VOUCHERS) }));
  }).listen(PORT, () => console.log(`Voucher Service listening on :${PORT}`));
}
module.exports = { applyVoucher };
