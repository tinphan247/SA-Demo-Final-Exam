# Câu 13: Kiến trúc Event-Driven — Chất lượng & Góc nhìn Logic

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 13

> **Đề bài:** Liệt kê đặc tính chất lượng & cách kiểm tra. Vẽ sơ đồ góc nhìn logic kèm công cụ cho kiến trúc Event-Driven. (Nộp kèm: giao diện nhập dữ liệu, cây thư mục mã nguồn hệ thống.)

---
### 1. Đặc tính chất lượng & Cách kiểm tra
| Đặc tính chất lượng | Phương pháp & Công cụ kiểm tra |
|---|---|
| Giảm ghép nối (Loose Coupling) | Producer (`POST /orders`) chỉ đẩy event vào `topicEvents`, không gọi trực tiếp sang Consumer. |
| Phản hồi nhanh & Đệm tải | Gửi `POST /orders` trên `:3030` nhận ngay `202 Accepted` trước khi xử lý nền hoàn tất. |
| Chịu lỗi & Cô lập (DLQ) | Gửi email chứa `fail` -> `processConsumers` đẩy vào `dlq[]` thay vì làm treo luồng chính. |
| Idempotency (Chống trùng) | Gửi trùng `idempotency_key: "idem_77"` -> `seenKeys` chặn và trả `409 Conflict`. |

### 2. Sơ đồ Góc nhìn Logic (Event-Driven Architecture)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  UI["Client (:3030)<br/>POST /orders"] --> PRD["EDA Producer<br/>event-driven/server.js"]
  PRD -->|"202 Accepted"| KFK["Event Broker / Topic<br/>Kafka (:9092) / topicEvents"]
  KFK -->|"Sub"| CON["Consumer (notify-group)<br/>processConsumers()"]
  CON -->|"Retry x3 fail"| DLQ["Dead Letter Queue (dlq[])<br/>GET /dlq"]
```

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện nhập dữ liệu Event-Driven (`http://localhost:3030`):**
![Giao diện Event-Driven](screenshots/eda-ui.png)

**Cây thư mục mã nguồn & Kết quả chạy thực tế:**
```text
event-driven/
└── server.js       # Producer API (:3030), Validation, seenKeys, processConsumers, DLQ, /lag, /metrics
docker-compose.yml  # Service kafka (apache/kafka:3.8.0 KRaft :9092)

$ curl -X POST http://localhost:3030/orders ... (qty: 2, idem_77)
HTTP 202 -> {"status":"Accepted (queued to Kafka)","event":{"event_id":"ev_65af1c","trace_id":"d85379fd","type":"OrderCreated","sku":"AO-01","qty":2,"idempotency_key":"idem_77","email":"an@shopmini.vn"}}
```
