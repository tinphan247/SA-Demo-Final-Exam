// Tái tạo trạng thái hiện tại từ Snapshot + chuỗi sự kiện (C12)
const events = [
  { stream_id: 'order-101', version: 1, type: 'OrderCreated', payload: { customer: 'user_45' } },
  { stream_id: 'order-101', version: 2, type: 'ItemAdded',    payload: { sku: 'AO-01', amount: 350000 } },
  { stream_id: 'order-101', version: 3, type: 'OrderPaid',    payload: { tx: 'tx_991' } },
  { stream_id: 'order-101', version: 4, type: 'OrderShipped', payload: { carrier: 'VNPost' } },
];

const snapshotV3 = { order_id: 'order-101', version: 3, status: 'PAID', total: 350000, tx: 'tx_991' };

function apply(state, ev) {
  switch (ev.type) {
    case 'OrderCreated': return { ...state, order_id: ev.stream_id, status: 'PENDING', total: 0, version: ev.version };
    case 'ItemAdded':    return { ...state, total: (state.total || 0) + ev.payload.amount, version: ev.version };
    case 'OrderPaid':    return { ...state, status: 'PAID', tx: ev.payload.tx, version: ev.version };
    case 'OrderShipped': return { ...state, status: 'SHIPPED', carrier: ev.payload.carrier, version: ev.version };
    default: return state;
  }
}

function replayAll() {
  return events.reduce(apply, {});
}

function replayFromSnapshot(snap) {
  return events.filter(e => e.version > snap.version).reduce(apply, { ...snap });
}

if (require.main === module) {
  console.log('1. Replay full (v0 -> v4):', replayAll());
  console.log('2. Replay from Snapshot v3 (chi doc 1 event v4):', replayFromSnapshot(snapshotV3));
}
module.exports = { apply, replayAll, replayFromSnapshot };
