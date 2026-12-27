// Chạy bằng Node.js để đo độ trễ P95 & RPS (tương đương kịch bản k6)
const TARGET = process.env.TARGET || 'http://localhost:3001/orders';
const CONCURRENCY = 20;
const TOTAL = 200;

async function main() {
  const latencies = [];
  let ok = 0, fail = 0;
  const start = performance.now();

  async function worker(count) {
    for (let i = 0; i < count; i++) {
      const t0 = performance.now();
      try {
        const res = await fetch(TARGET, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sku: 'AO-01', qty: 1, amount: 175000 }),
        });
        if (res.ok) ok++; else fail++;
      } catch { fail++; }
      latencies.push(performance.now() - t0);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(Math.ceil(TOTAL / CONCURRENCY))));
  latencies.sort((a, b) => a - b);
  const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
  const totalMs = performance.now() - start;
  console.log(`Target: ${TARGET}`);
  console.log(`Requests: ${ok + fail} (OK: ${ok}, Fail: ${fail})`);
  console.log(`Duration: ${totalMs.toFixed(1)}ms | RPS: ${(((ok + fail) / totalMs) * 1000).toFixed(1)}`);
  console.log(`Latency P95: ${p95.toFixed(2)}ms`);
}
main();
