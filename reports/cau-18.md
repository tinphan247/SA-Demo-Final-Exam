# Câu 18: Góc nhìn Tiến trình — Xuất báo cáo thống kê (Kappa)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 18

> **Đề bài:** Vẽ sơ đồ góc nhìn tiến trình (process view) cho chức năng xuất báo cáo thống kê của hệ thống Lambda hoặc Kappa. (Nộp kèm: giao diện báo cáo, giao diện hiển thị dữ liệu thô của báo cáo.)

---
### 1. Sơ đồ Góc nhìn Tiến trình (Process View — Xuất báo cáo doanh thu)
```mermaid
%%{init: {'theme': 'neutral'}}%%
sequenceDiagram
  autonumber
  participant E as Stream Events (OrderPaid)
  participant S as stream-job.js (:3040)
  participant M as Serving Map (hourlyServing)
  participant A as Admin Dashboard
  E->>S: POST /events {hour:"16:00", amount:350000}
  S->>M: Cộng dồn orders += 1, revenue += 350000
  A->>S: GET /reports/revenue (và /reports/revenue.csv)
  S->>M: Đọc 4 dòng tổng hợp sẵn (13:00..16:00)
  S-->>A: Trả JSON vẽ biểu đồ + File CSV dữ liệu thô
```

### 2. Phân tích Đầu vào — Biến đổi — Đầu ra
- **Đầu vào (Input):** Sự kiện `OrderPaid` (`{hour: "16:00", amount: 350000}`) và truy vấn `GET /reports/revenue` / `GET /reports/revenue.csv`.
- **Biến đổi:** Luồng xử lý cộng dồn sẵn `orders` và `revenue` theo từng khóa `hour` vào bảng tổng hợp `hourlyServing`, sau đó định dạng thành JSON (cho biểu đồ) và chuỗi CSV (cho dữ liệu thô).
- **Đầu ra (Output):** Biểu đồ cột trực quan doanh thu theo giờ và bảng/file `revenue.csv`.

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện báo cáo biểu đồ & bảng dữ liệu trực quan (`http://localhost:3040`):**
![Giao diện Báo cáo Kappa](screenshots/kappa-ui.png)

**Dữ liệu thô của báo cáo (`GET /reports/revenue.csv` & JSON thực tế):**
```text
$ curl -s http://localhost:3040/reports/revenue.csv
hour,orders,revenue
13:00,31,10850000
14:00,42,14700000
15:00,27,9450000
16:00,1,350000
```
