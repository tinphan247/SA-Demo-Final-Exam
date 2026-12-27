# Câu 17: Kiến trúc Kappa / Lambda — Chất lượng & Góc nhìn Logic

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 17

> **Đề bài:** Liệt kê đặc tính chất lượng, công cụ & bước kiểm tra. Vẽ sơ đồ góc nhìn logic kèm công cụ cho kiến trúc Lambda hoặc Kappa. (Nộp kèm: giao diện nhập dữ liệu, cây thư mục mã nguồn.)

---
### 1. Đặc tính chất lượng & Cách kiểm tra (Chọn kiến trúc Kappa)
| Đặc tính chất lượng | Công cụ & Bước kiểm tra |
|---|---|
| Độ trễ xử lý thấp | Bắn `POST /events` trên `kappa-analytics/stream-job.js (:3040)` -> `GET /reports/revenue` cập nhật ngay. |
| Đơn giản hóa bảo trì | Chỉ dùng 1 luồng streaming duy nhất (`hourlyServing`), tránh lệch logic giữa Batch và Speed như Lambda. |
| Chính xác số liệu | Đối chiếu tổng `orders` và `revenue` trong bảng Serving với tổng sự kiện đầu vào. |

### 2. Sơ đồ Góc nhìn Logic (Kiến trúc Kappa)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  SRC["Sự kiện OrderPaid<br/>POST /events (:3040)"] --> KFK["Kafka Log / Stream<br/>(:9092)"]
  KFK -->|"1 luồng duy nhất"| STR["Stream Aggregation<br/>kappa-analytics/stream-job.js<br/>(Cộng dồn theo giờ)"]
  STR --> SRV["Serving View<br/>hourlyServing Map / ClickHouse"]
  SRV -->|"GET /reports/revenue"| UI["Dashboard UI & CSV"]
```
*(So sánh nhanh: Kiến trúc **Lambda** tách 2 nhánh Batch Layer + Speed Layer rồi gộp ở Serving; **Kappa** gộp thành 1 luồng streaming duy nhất, gọn hơn và dễ kiểm soát công thức.)*

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện nhập dữ liệu sự kiện & xem kết quả Kappa (`http://localhost:3040`):**
![Giao diện Kappa Analytics](screenshots/kappa-ui.png)

**Cây thư mục mã nguồn & Kết quả thực tế:**
```text
kappa-analytics/
└── stream-job.js    # Nhận OrderPaid (/events), cộng dồn theo giờ, xuất /reports/revenue & .csv (:3040)

$ curl -X POST http://localhost:3040/events -d '{"hour":"16:00","amount":350000}'
{"ok":true,"row":{"hour":"16:00","orders":1,"revenue":350000}}
```
