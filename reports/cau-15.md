# Câu 15: Góc nhìn Tiến trình — Nhập dữ liệu & Kiểm tra hợp lệ (Event-Driven)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 15

> **Đề bài:** Vẽ góc nhìn tiến trình (process view) cho chức năng nhập dữ liệu vào hệ thống Event-Driven. Giải thích công cụ & từng bước kiểm tra tính hợp lệ và ghi dữ liệu.

---
### 1. Sơ đồ Góc nhìn Tiến trình (Process View — Nhập & Kiểm tra dữ liệu)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  IN["1. Input JSON<br/>POST /orders"] --> VAL{"2. Schema Check<br/>sku && qty > 0?"}
  VAL -->|"Sai"| E400["HTTP 400 Bad Request<br/>Không đẩy vào hàng đợi"]
  VAL -->|"Đúng"| IDEM{"3. Idempotency<br/>seenKeys.has(key)?"}
  IDEM -->|"Trùng"| E409["HTTP 409 Conflict<br/>Chống gửi đúp"]
  IDEM -->|"Mới"| PUB["4. Tạo Event & Queue<br/>202 Accepted"]
  PUB --> CON["5. processConsumers()<br/>Ghi nhận / Đẩy DLQ nếu lỗi"]
```

### 2. Công cụ & Các bước kiểm tra tính hợp lệ và ghi dữ liệu
1. **Tiếp nhận đầu vào:** `event-driven/server.js` (`:3030`) đọc body JSON từ `POST /orders`.
2. **Kiểm tra cấu trúc (Schema Validation):** Kiểm tra `sku` không rỗng, `qty` phải là kiểu số và `qty > 0`. Nếu sai (ví dụ `qty: -5`) -> trả ngay `HTTP 400`, **tuyệt đối không đẩy dữ liệu rác vào hàng đợi**.
3. **Kiểm tra trùng lặp (Idempotency):** Kiểm tra `idempotency_key` trong `seenKeys` (Set/Redis). Nếu đã tồn tại (`idem_77`) -> trả `HTTP 409 Conflict`.
4. **Ghi & Phát sự kiện:** Sinh `event_id` và `trace_id`, đẩy vào `topicEvents`, trả `HTTP 202 Accepted`, rồi kích hoạt `processConsumers()`.

---
### 3. Bảng Đầu vào — Biến đổi — Đầu ra thực tế
| Trường hợp kiểm thử | Đầu vào (Input) | Biến đổi / Kiểm tra | Đầu ra thực tế (Output) |
|---|---|---|---|
| Hợp lệ | `{"sku":"AO-01","qty":2,"idempotency_key":"idem_77"}` | Pass Schema + Chưa có trong `seenKeys` | `HTTP 202` (`ev_65af1c`) |
| Sai dữ liệu | `{"sku":"AO-01","qty":-5}` | Vi phạm `qty > 0` | `HTTP 400` (`qty must be > 0`) |
| Gửi trùng | Gửi lại `idempotency_key:"idem_77"` | Phát hiện trùng trong `seenKeys` | `HTTP 409` (`Duplicate idempotency_key`) |

### 4. Kết quả kiểm thử thực tế từ `shopmini-arch-lab` (Không yêu cầu nộp bản in)
```text
# 1. Hợp lệ -> 202 Accepted
HTTP 202: {"status":"Accepted (queued to Kafka)","event":{"event_id":"ev_65af1c","trace_id":"d85379fd","type":"OrderCreated","sku":"AO-01","qty":2,"idempotency_key":"idem_77","email":"an@shopmini.vn"}}
# 2. Sai dữ liệu -> 400 Bad Request
HTTP 400: {"error":"Schema Validation Failed: qty must be > 0"}
# 3. Gửi trùng -> 409 Conflict
HTTP 409: {"error":"Duplicate idempotency_key","key":"idem_77"}
```
