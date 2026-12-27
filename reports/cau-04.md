# Câu 4: Góc nhìn Giám sát — Observability (Logging & Tracing)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 4

> **Đề bài:** Vẽ sơ đồ góc nhìn giám sát (observability: logging và tracing) kèm công cụ cho Microservices. (Nộp kèm: câu lệnh xem kết quả giám sát, kết quả thu được từ câu lệnh, giao diện xem báo cáo trực quan dạng biểu đồ.)

---
### 1. Sơ đồ Góc nhìn Giám sát (Logging, Metrics & Tracing)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  C["Client"] -->|"x-trace-id"| ORD["order-service (:3001)<br/>JSON Log + /metrics"]
  ORD -->|"x-trace-id"| INV["inventory-service (:3003)<br/>/metrics"]
  ORD -->|"x-trace-id"| PAY["payment-service (:3002)<br/>/metrics"]
  ORD -->|"stdout JSON"| LOG["Container Logs<br/>trace_id: b6ef0453"]
  PROM["Prometheus (:9090)<br/>observability/prometheus.yml"] -->|"Scrape 15s /metrics"| ORD
  PROM -->|"Scrape 15s"| PAY
  PROM -->|"Scrape 15s"| INV
  PROM --> GRAF["Grafana (:3300)<br/>Biểu đồ trực quan"]
```

### 2. Cơ chế cài đặt trong mã nguồn thực tế
- **Tracing & Logging (`services/order/index.js`):** Mỗi request vào `Order` được gán `trace_id` (8 ký tự từ `crypto.randomUUID()`), truyền qua header `x-trace-id` sang `Inventory` và `Payment`, đồng thời in log cấu trúc JSON (`ts, level, service, trace_id, msg`).
- **Metrics (`observability/prometheus.yml`):** Prometheus quét định kỳ 15 giây vào endpoint `/metrics` của các cổng `3001, 3002, 3003, 3005` để thu thập bộ đếm `http_requests_total` và `orders_created_total`, hiển thị biểu đồ trên Grafana (`:3300`).

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Câu lệnh xem kết quả giám sát & Kết quả thu được thật:**
```text
# 1. Xem Metrics của Order Service
$ curl -s http://localhost:3001/metrics
# TYPE http_requests_total counter
http_requests_total{service="order"} 2
orders_created_total 1

# 2. Log JSON có trace_id khi Order xử lý đơn hàng
{"ts":"2026-12-27T18:24:56.110Z","level":"info","service":"order-service","trace_id":"b6ef0453","msg":"Creating order","orderId":101,"sku":"AO-01","qty":2}

# 3. Xem danh sách target trên Prometheus / Grafana
$ docker compose up -d prometheus grafana
# Truy cập Prometheus: http://localhost:9090 | Grafana: http://localhost:3300
```

**Giao diện hệ thống & Biểu đồ giám sát (Order Metrics / Kappa Chart minh họa):**
![Giao diện Order Metrics](screenshots/ms-order.png)
*(Khi chạy `docker compose up -d prometheus grafana`, chụp thêm màn hình biểu đồ `http_requests_total` tại `http://localhost:3300` để nộp kèm.)*
