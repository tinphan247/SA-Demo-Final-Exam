# Câu 12: Sơ đồ Lưu trữ, Luồng Dữ liệu & Tái tạo Trạng thái (Event Sourcing)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 12

> **Đề bài:** Vẽ sơ đồ lưu trữ + công cụ cài đặt. Vẽ luồng dữ liệu từ trạng thái đầu đến cuối. Giải thích cơ chế, công cụ & bước tái tạo trạng thái hiện tại.

---
### 1. Sơ đồ Lưu trữ & Công cụ cài đặt (`event-sourcing/schema.sql`)
```mermaid
%%{init: {'theme': 'neutral'}}%%
erDiagram
  EVENTS {
    bigserial id PK
    varchar stream_id
    int version
    varchar event_type
    jsonb payload
    timestamptz created_at
  }
  SNAPSHOTS {
    varchar stream_id PK
    int version PK
    jsonb state_json
    timestamptz created_at
  }
  EVENTS ||--o| SNAPSHOTS : "chụp mốc định kỳ"
```
- **Công cụ & Bước cài đặt lưu trữ:** Dùng **PostgreSQL 16** (`docker-compose.yml`), chạy `event-sourcing/schema.sql` tạo bảng `events` (ràng buộc `UNIQUE(stream_id, version)` chống ghi đè đồng thời) và bảng `snapshots` (khóa chính kép `stream_id, version`).

### 2. Luồng Dữ liệu từ Trạng thái ban đầu đến Trạng thái cuối cùng
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  S0["v0: {}<br/>Trạng thái rỗng"] -->|"apply OrderCreated"| E1["v1: PENDING<br/>total: 0"]
  E1 -->|"apply ItemAdded (350k)"| E2["v2: PENDING<br/>total: 350000"]
  E2 -->|"apply OrderPaid (tx_991)"| E3["v3: PAID<br/>total: 350000"]
  E3 -.->|"Lưu mốc"| SN["Snapshot v3<br/>PAID · 350000"]
  E3 -->|"apply OrderShipped"| E4["v4: SHIPPED<br/>carrier: VNPost"]
  SN -.->|"Nạp v3 + đọc v4"| E4
```

---
### 3. Cơ chế, Công cụ & Các bước Tái tạo Trạng thái hiện tại
- **Cơ chế (Left-fold / Replay):** Trạng thái hiện tại không lưu cố định ở 1 dòng bị ghi đè mà được tính bằng cách cho trạng thái ban đầu đi lần lượt qua hàm `apply(state, event)` theo thứ tự `version` tăng dần. Để tăng tốc khi lịch sử dài, hệ thống nạp **Snapshot** gần nhất rồi chỉ đọc các event có `version > snapshot.version`.
- **Công cụ:** Node.js (`event-sourcing/replay.js`) + PostgreSQL (`events`, `snapshots`).
- **Các bước thực hiện:**
  1. Đọc `snapshotV3` mới nhất của `order-101` (nếu không có thì bắt đầu từ `{}`).
  2. Truy vấn các sự kiện có `version > 3` theo thứ tự `version ASC` (chỉ còn 1 event `v4: OrderShipped`).
  3. Gọi hàm `apply(state, ev)` qua `Array.prototype.reduce`.
  4. Thu được trạng thái hiện tại cuối cùng: `status: "SHIPPED", total: 350000, version: 4`.

### 4. Kết quả chạy thực tế `npm run replay:es` (Không yêu cầu nộp bản in)
```text
$ npm run replay:es
1. Replay full (v0 -> v4): { order_id: 'order-101', status: 'SHIPPED', total: 350000, version: 4, tx: 'tx_991', carrier: 'VNPost' }
2. Replay from Snapshot v3 (chi doc 1 event v4): { order_id: 'order-101', version: 4, status: 'SHIPPED', total: 350000, tx: 'tx_991', carrier: 'VNPost' }
```
