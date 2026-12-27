# Câu 11: Góc nhìn Tiến trình — Xuất danh sách (Event Sourcing)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 11

> **Đề bài:** Vẽ sơ đồ góc nhìn tiến trình (process view) cho chức năng xuất một danh sách từ hệ thống Event Sourcing. (Nộp kèm: giao diện xem một danh sách của hệ thống.)

---
### 1. Sơ đồ Góc nhìn Tiến trình (Process View — Xuất danh sách đơn hàng)
```mermaid
%%{init: {'theme': 'neutral'}}%%
sequenceDiagram
  autonumber
  participant A as Admin UI (:3020)
  participant Q as Query API (GET /orders)
  participant R as Read Model Map (readModel)
  Note over Q,R: Tuyệt đối không replay bảng events khi đọc danh sách
  A->>Q: GET /orders
  Q->>R: Lấy toàn bộ bản ghi đã projection [...readModel.values()]
  R-->>Q: Trả mảng Order [order-101, order-102] + eventsCount=6
  Q-->>A: HTTP 200 JSON {items, eventsCount}
  A->>A: Render bảng danh sách lên giao diện HTML
```

### 2. Phân tích Đầu vào — Biến đổi — Đầu ra
- **Giá trị đầu vào (Input):** Yêu cầu HTTP `GET /orders` khi Admin mở trang hoặc bấm nút "Làm mới Danh sách".
- **Biến đổi tại thành phần:** Query API không quét lại mảng `eventStore`, mà đọc trực tiếp từ `readModel` (Map đã được Projector cập nhật sẵn mỗi khi có event mới), chuyển sang mảng JSON.
- **Giá trị đầu ra (Output):** JSON `{"items": [{"order_id": "order-101", "status": "PAID", "total": 350000, "version": 3}, ...], "eventsCount": 6}` hiển thị thành bảng 4 cột (Stream, Ver, Status, Total).

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện xem danh sách đơn hàng (`http://localhost:3020`):**
![Giao diện Danh sách Read Model](screenshots/es-ui.png)

**Kết quả API `GET /orders` thực tế ghi nhận:**
```json
{
  "items": [
    {
      "order_id": "order-101",
      "status": "PAID",
      "total": 350000,
      "version": 3,
      "updated_at": "14:02:11",
      "tx": "tx_991"
    },
    {
      "order_id": "order-102",
      "status": "PAID",
      "total": 520000,
      "version": 3,
      "updated_at": "01:24:58",
      "tx": "tx_8473"
    }
  ],
  "eventsCount": 6
}
```
