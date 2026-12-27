# Câu 2: Góc nhìn Logic, Giao tiếp liên dịch vụ & Tiến trình (Microservices)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 2

> **Đề bài:** Vẽ sơ đồ góc nhìn logic kèm công cụ, giải thích giao tiếp giữa các dịch vụ (inter-service communication), vẽ góc nhìn tiến trình (process view) cho 1 use case. (Nộp kèm: giao diện trong use case vừa vẽ, câu lệnh cài đặt mã nguồn.)

---
### 1. Góc nhìn Logic & Giao tiếp liên dịch vụ
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  UI["Client<br/>HTTP/JSON"] --> GW["NGINX Gateway<br/>:8080"]
  GW --> ORD["Order Service (:3001)<br/>Node.js HTTP"]
  ORD -->|"Sync HTTP POST /reserve"| INV["Inventory Service (:3003)<br/>Stock Map / PG"]
  ORD -->|"Sync HTTP POST /charge"| PAY["Payment Service (:3002)<br/>Tx Processor"]
  ORD -.->|"Async Fire-and-forget /notify"| NTF["Notify Service (:3004)<br/>Log / Kafka"]
```
- **Giao tiếp đồng bộ (Synchronous HTTP/REST):** `Order` gọi trực tiếp `Inventory (/reserve)` và `Payment (/charge)` vì cần biết ngay kết quả còn hàng và thu tiền thành công hay không trước khi chốt đơn.
- **Giao tiếp bất đồng bộ (Asynchronous):** `Order` gửi yêu cầu sang `Notify (/notify)` theo cơ chế không chờ đợi (fire-and-forget / qua Kafka ở bản production); nếu `Notify` tắt, đơn hàng vẫn trả `201 Created`.

### 2. Góc nhìn Tiến trình (Process View) — Use case "Đặt hàng"
```mermaid
%%{init: {'theme': 'neutral'}}%%
sequenceDiagram
  autonumber
  participant U as Client
  participant O as Order (:3001)
  participant I as Inventory (:3003)
  participant P as Payment (:3002)
  participant N as Notify (:3004)
  U->>O: POST /orders {sku:"AO-01", qty:2, amount:350000}
  O->>I: POST /reserve {sku:"AO-01", qty:2}
  I-->>O: 200 OK (remaining: 98)
  O->>P: POST /charge {orderId:101, amount:350000}
  alt Thành công
    P-->>O: 200 OK {status:"PAID", tx:"tx_6353"}
    O--)N: POST /notify {orderId:101, event:"OrderPaid"}
    O-->>U: 201 Created {order#101, status:"PAID"}
  else Thanh toán lỗi (402)
    P-->>O: 402 Payment Declined
    O->>I: POST /release {sku:"AO-01", qty:2}
    O-->>U: 402 Error (Đã hoàn trả tồn kho)
  end
```

---
### 3. Phân tích Giá trị Đầu vào / Biến đổi / Đầu ra
- **Đầu vào (Input):** JSON `{"sku": "AO-01", "qty": 2, "amount": 350000}` gửi qua `POST /orders`.
- **Biến đổi:** `Order` sinh `orderId=101` và `trace_id`; `Inventory` trừ tồn kho 100 -> 98; `Payment` tạo mã giao dịch `tx_6353`; nếu `Payment` lỗi 402 thì gọi `/release` hoàn trả 2 sản phẩm (cơ chế bù trừ Saga).
- **Đầu ra (Output):** HTTP `201 Created` kèm thông tin đơn hàng trạng thái `PAID`.

### 4. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện hiển thị kết quả Use case (`http://localhost:3001`):**
![Giao diện Order Use Case](screenshots/ms-order.png)

**Câu lệnh cài đặt, khởi chạy & Kết quả gọi API thật:**
```text
$ npm run start:ms
Payment Service listening on :3002 | Inventory :3003 | Notify :3004 | Voucher :3005 | Order :3001

$ curl -X POST http://localhost:3001/orders -H "Content-Type: application/json" -d '{"sku":"AO-01","qty":2,"amount":350000}'
HTTP 201
{"order":{"id":101,"sku":"AO-01","qty":2,"amount":350000,"voucher_code":null,"status":"PAID","tx":"tx_6353"},"trace_id":"b6ef0453"}
```
