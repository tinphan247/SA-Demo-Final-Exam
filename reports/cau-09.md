# Câu 9: Event Sourcing — Chất lượng & Góc nhìn Logic

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 9

> **Đề bài:** Liệt kê đặc tính chất lượng & cách kiểm tra. Vẽ sơ đồ góc nhìn logic kèm công cụ cho thiết kế Event Sourcing. (Nộp kèm: giao diện nhập dữ liệu, cây thư mục mã nguồn hệ thống.)

---
### 1. Đặc tính chất lượng & Cách kiểm tra
| Đặc tính chất lượng | Phương pháp & Công cụ kiểm tra |
|---|---|
| Kiểm toán toàn vẹn (Auditability) | Kiểm tra chuỗi sự kiện `OrderCreated -> ItemAdded -> OrderPaid` chỉ append, không ghi đè. |
| Khả năng tái tạo (Replayability) | Gọi `POST /replay` trên `:3020` hoặc chạy `replay.js` đối chiếu trạng thái dựng lại khớp 100%. |
| Tối ưu đọc/ghi (CQRS) | Nhánh ghi append vào `eventStore`; nhánh đọc `GET /orders` đọc trực tiếp từ `readModel`. |

### 2. Sơ đồ Góc nhìn Logic (Event Sourcing + CQRS)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  U["Client (:3020)"] -->|"POST /commands/create-and-pay"| CMD["Command Handler<br/>event-sourcing/server.js"]
  CMD --> AGG["Order Aggregate<br/>apply(state, ev)"]
  AGG -->|"Append Only"| ES["Event Store<br/>eventStore[] / PG events"]
  ES -->|"Projector"| RM["Read Model<br/>readModel Map / MongoDB"]
  RM -->|"GET /orders"| QRY["Query API"]
  QRY --> U
```

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện nhập dữ liệu & danh sách Event Sourcing (`http://localhost:3020`):**
![Giao diện Event Sourcing](screenshots/es-ui.png)

**Cây thư mục mã nguồn & Kết quả thực nghiệm:**
```text
event-sourcing/
├── schema.sql      # Lược đồ PostgreSQL (bảng events & snapshots)
├── replay.js       # Hàm apply(state, ev) & cơ chế tái tạo từ Snapshot
└── server.js       # Command API, Event Store, Projector & Query API (:3020)

$ curl -s http://localhost:3020/orders
{"items":[{"order_id":"order-101","status":"PAID","total":350000,"version":3},{"order_id":"order-102","status":"PAID","total":520000,"version":3}],"eventsCount":6}
```
