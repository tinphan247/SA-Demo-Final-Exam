const test = require('node:test');
const assert = require('node:assert/strict');
const { applyVoucher } = require('./index');

test('Voucher GIAM20 giảm đúng 20% trên đơn 350.000đ', () => {
  const res = applyVoucher('GIAM20', 350000);
  assert.equal(res.valid, true);
  assert.equal(res.discount, 70000);
  assert.equal(res.finalAmount, 280000);
});

test('Voucher hết hạn không được áp dụng', () => {
  const res = applyVoucher('EXPIRED', 350000);
  assert.equal(res.valid, false);
  assert.equal(res.finalAmount, 350000);
});
