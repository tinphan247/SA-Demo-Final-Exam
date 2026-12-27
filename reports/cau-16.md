# Câu 16: Góc nhìn Giám sát — Log, Trace & Monitor sự kiện (Event-Driven)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 16

> **Đề bài:** Vẽ sơ đồ góc nhìn giám sát (observability) (logging và tracing) kèm công cụ cho Event-Driven. Giải thích các bước log, trace và monitor sự kiện. (Nộp kèm: câu lệnh xem kết quả giám sát, giao diện hiển thị kết quả.)

---
### 1. Sơ đồ Góc nhìn Giám sát (EDA Observability)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  PRD["Producer (:3030)"] -->|"Gắn event_id + trace_id"| KFK["Topic Events"]
  KFK --> CON["Consumer (notify-group)"]
  CON -->|"Lỗi SMTP"| DLQ["DLQ (dlq[])"]
  APP["Endpoints Giám sát<br/>/lag · /dlq · /metrics"] --> PROM["Prometheus (:9090)<br/>kafka_consumergroup_lag"]
  PROM --> GRAF["Grafana / EDA UI (:3030)"]
```

### 2. Các bước Log, Trace và Monitor sự kiện từ phát sinh đến xử lý
1. **Logging:** Khi tạo sự kiện tại Producer và khi lỗi rơi vào DLQ, hệ thống lưu kèm `event_id`, `error`, và `ts` (timestamp) để truy vết nguyên nhân.
2. **Tracing:** Mỗi sự kiện sinh ra một `trace_id` duy nhất (ví dụ `aa782470`) đi theo bản ghi sự kiện từ lúc phát sinh đến lúc Consumer xử lý hoặc đẩy vào DLQ.
3. **Monitoring:** Endpoint `GET /lag` và `GET /metrics` xuất các chỉ số `kafka_consumergroup_lag` (số tin chưa đọc = `total - offset`) và `kafka_dlq_messages_total` cho Prometheus thu thập.

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Câu lệnh xem kết quả giám sát & Kết quả thu được:**
```text
$ curl -s http://localhost:3030/lag
{"group":"notify-group","total":2,"offset":2,"lag":0,"dlq_count":1}

$ curl -s http://localhost:3030/dlq
{"items":[{"event_id":"ev_751dab","trace_id":"aa782470","type":"OrderCreated","sku":"QUAN-02","qty":1,"idempotency_key":"idem_88","email":"fail@shopmini.vn","error":"SMTP Connection Timeout (retried x3)","ts":"2026-12-27T18:24:58.540Z"}]}

$ curl -s http://localhost:3030/metrics
kafka_consumergroup_lag{group="notify-group"} 0
kafka_dlq_messages_total 1
```

**Giao diện hiển thị kết quả giám sát Lag & DLQ (`http://localhost:3030`):**
![Giao diện EDA Monitor](screenshots/eda-ui.png)
