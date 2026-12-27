# Câu 5: Góc nhìn Phát triển, Lưu trữ & Thêm/Sửa thành phần (Microservices)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 5

> **Đề bài:** Vẽ góc nhìn phát triển (mục đích từng thư mục), sơ đồ lưu trữ (mục đích từng thực thể), ví dụ từng bước thêm/kiểm thử thành phần mới và sửa thành phần cũ. (Nộp kèm: cấu trúc thư mục mã nguồn, lệnh cài đặt & test thành phần mới, lệnh sửa thành phần cũ.)

---
### 1. Góc nhìn Phát triển (Development View)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TB
  ROOT["shopmini-arch-lab/"] --> SVC["services/ — Mã nguồn từng dịch vụ độc lập"]
  ROOT --> GW["gateway/ — Cấu hình NGINX API Gateway"]
  ROOT --> K8S["k8s/ — Manifest triển khai Kubernetes"]
  ROOT --> OBS["observability/ — Cấu hình Prometheus scrape"]
  SVC --> ORD["order/ (index.js, order.test.js, Dockerfile)"]
  SVC --> PAY["payment/ (index.js)"]
  SVC --> INV["inventory/ (index.js)"]
  SVC --> NTF["notify/ (index.js)"]
  SVC --> VCH["voucher/ [MỚI] (index.js, voucher.test.js)"]
```

### 2. Góc nhìn Lưu trữ (Database-per-Service)
```mermaid
%%{init: {'theme': 'neutral'}}%%
erDiagram
  ORDERS ||--o{ PAYMENTS : "orderId (API ref)"
  ORDERS ||--o{ INVENTORY : "sku (API ref)"
  ORDERS ||--o{ VOUCHERS : "voucher_code (optional)"
  ORDERS { int id PK string sku int qty int amount string status }
  INVENTORY { string sku PK int stock }
  PAYMENTS { string tx PK int orderId string status }
  VOUCHERS { string code PK int percent bool active }
```

---
### 3. Các bước Thêm thành phần mới & Sửa thành phần đã có
- **Thêm mới `voucher-service (:3005)`:**
  1. Tạo thư mục `services/voucher/` gồm `index.js` (logic `applyVoucher`) và `voucher.test.js`.
  2. Chạy kiểm thử độc lập bằng `node --test services/voucher/voucher.test.js`.
  3. Tạo `k8s/voucher-deployment.yaml` và mở route `/api/vouchers` trong `gateway/nginx.conf`.
- **Sửa thành phần cũ `order-service (:3001)`:**
  1. Thêm trường `voucher_code: body.voucher_code || null` (optional để tương thích ngược) trong `services/order/index.js`.
  2. Chạy `node --test services/order/order.test.js`, build tag mới `1.1.0` và rolling update lên K8s.

### 4. Minh chứng thực tế từ `shopmini-arch-lab`
```text
$ tree /F services gateway k8s
services/{inventory,notify,order,payment,voucher}, gateway/nginx.conf, k8s/*.yaml

# [THÊM MỚI] Kiểm thử & kiểm tra Voucher Service (:3005)
$ node --test services/voucher/voucher.test.js
pass 2 | fail 0 (GIAM20 giảm 70.000đ trên 350.000đ; EXPIRED bị từ chối)
$ curl -s "http://localhost:3005/vouchers/check?code=GIAM20&amount=350000"
{"valid":true,"percent":20,"discount":70000,"finalAmount":280000}

# [SỬA CŨ] Kiểm thử Order Service & Rolling Update
$ node --test services/order/order.test.js   # pass 1 | fail 0
$ kubectl set image deployment/order-service order=shopmini/order:1.1 -n shopmini
```
