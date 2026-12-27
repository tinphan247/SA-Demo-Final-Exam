# ShopMini Architecture Lab (`shopmini-arch-lab`)

Monorepo mẫu phục vụ thực hành, chụp giao diện và chạy lệnh minh họa cho **20 câu hỏi vấn đáp Kiến trúc Phần mềm** trên miền bài toán sàn TMĐT **ShopMini**.

## Chạy nhanh (Chỉ cần Node.js >= 20, không cần cài thêm thư viện nặng)

```bash
# 1. Chạy toàn bộ unit tests (Order & Voucher)
npm test

# 2. Build trang tĩnh JAMstack (Câu 8)
npm run build:jamstack

# 3. Chạy thử Replay Event Sourcing từ Snapshot (Câu 12)
npm run replay:es

# 4. Khởi chạy từng cụm demo để chụp giao diện & test API:
npm run start:ms         # Microservices (:3001..3005)
npm run start:mfe        # Micro-Frontends (:3010 Shell, :3011 Catalog, :3012 Cart)
npm run start:es         # Event Sourcing + CQRS (:3020)
npm run start:eda        # Event-Driven + Lag/DLQ (:3030)
npm run start:kappa      # Kappa Analytics + Chart/CSV (:3040)
npm run start:agent      # LLM-based Agent + RAG + Guardrails (:3050)

# 5. (Tùy chọn) Chạy toàn bộ bằng Docker Compose
docker compose up -d
```

## Bộ 20 Báo Cáo Chuẩn Chỉnh (In A4 2 mặt)

- **File PDF gộp 20 câu (40 trang, mỗi câu đúng 2 trang A4):** `reports/BaoCao-20-Cau-KienTrucPhanMem.pdf`
- **20 file Markdown (Mermaid):** `reports/cau-01.md` … `reports/cau-20.md`
- **Trang HTML in tổng hợp:** `reports/print-all.html`
- **Ảnh chụp UI thực tế:** `reports/screenshots/*.png`

## Bản đồ ánh xạ 20 Câu Hỏi PDF → Thư mục & Lệnh

| Câu | Chủ đề | Thư mục / File chính | Giao diện / Lệnh minh họa |
|---|---|---|---|
| **C1** | Microservices: Chất lượng & Triển khai | `services/*`, `docker-compose.yml`, `k8s/` | `npm run loadtest`, `kubectl apply -f k8s/` |
| **C2** | Microservices: Logic, Giao tiếp & Process | `services/order/index.js`, `payment/`, `inventory/` | `POST http://localhost:3001/orders` |
| **C3** | Microservices: Bảo mật & Mở rộng | `gateway/nginx.conf`, `k8s/hpa.yaml` | `curl` 401/200 JWT, `kubectl autoscale` |
| **C4** | Microservices: Observability | `observability/prometheus.yml`, `services/order` | `curl localhost:3001/metrics`, JSON log `trace_id` |
| **C5** | Microservices: Phát triển & Lưu trữ | `services/voucher/` (MỚI), `services/order/` (SỬA) | `node --test services/voucher/voucher.test.js` |
| **C6** | Micro-Frontends: Logic & Giao tiếp | `micro-frontends/shell/`, `catalog/`, `cart/` | Mở `:3010`, `:3011`, `:3012` |
| **C7** | Micro-Frontends: Triển khai | `micro-frontends/deploy.sh` | `bash micro-frontends/deploy.sh` |
| **C8** | JAMstack: Chất lượng & Logic | `jamstack/build.js`, `jamstack/content/`, `jamstack/out/` | `npm run build:jamstack`, mở `jamstack/out/index.html` |
| **C9** | Event Sourcing: Chất lượng & Logic | `event-sourcing/server.js` | Mở `http://localhost:3020` |
| **C10** | Event Sourcing: Triển khai | `event-sourcing/schema.sql`, `docker-compose.yml` | `docker compose up -d postgres kafka mongodb` |
| **C11** | Event Sourcing: Process xuất danh sách | `event-sourcing/server.js` (`GET /orders`) | Mở `http://localhost:3020` (bảng Read Model) |
| **C12** | Event Sourcing: Lưu trữ & Replay | `event-sourcing/schema.sql`, `event-sourcing/replay.js` | `npm run replay:es` |
| **C13** | Event-Driven: Chất lượng & Logic | `event-driven/server.js` | Mở `http://localhost:3030` |
| **C14** | Event-Driven: Triển khai | `docker-compose.yml` (Kafka + Kafka UI) | `docker compose up -d kafka kafka-ui` |
| **C15** | Event-Driven: Process nhập dữ liệu | `event-driven/server.js` (`POST /orders`) | Gửi `qty: 2` (202) vs `qty: -5` (400) |
| **C16** | Event-Driven: Observability | `event-driven/server.js` (`/metrics`, `/lag`, `/dlq`) | `curl localhost:3030/lag`, `curl localhost:3030/dlq` |
| **C17** | Kappa / Lambda: Chất lượng & Logic | `kappa-analytics/stream-job.js` | Mở `http://localhost:3040` |
| **C18** | Kappa / Lambda: Process xuất báo cáo | `kappa-analytics/public/index.html` | Mở `http://localhost:3040` (Biểu đồ + Raw CSV) |
| **C19** | LLM-based Agent: Chất lượng & Logic | `llm-agent/server.js`, `llm-agent/docs/policies.md` | Mở `http://localhost:3050` (Chat ReAct + RAG) |
| **C20** | LLM-based Agent: Triển khai | `k8s/agent-deployment.yaml`, `llm-agent/server.js` | `kubectl apply -f k8s/agent-deployment.yaml`, Trace UI `:3050` |
