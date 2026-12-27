# Câu 7: Góc nhìn Triển khai (Micro-Frontends)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 7

> **Đề bài:** Vẽ sơ đồ góc nhìn triển khai và ghi chú công cụ triển khai từng thành phần Micro-Frontends. Liệt kê các bước triển khai. (Nộp kèm: một số câu lệnh cần thiết để triển khai hệ thống.)

---
### 1. Sơ đồ Góc nhìn Triển khai (Micro-Frontends)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  GIT["Git Repository<br/>micro-frontends/{shell,catalog,cart}"] --> CI["Build / CI Script<br/>micro-frontends/deploy.sh"]
  CI -->|"Sync /shell/"| S3S["Object Storage (S3)<br/>Bucket /shell/index.html"]
  CI -->|"Sync /catalog/"| S3C["Object Storage (S3)<br/>Bucket /catalog/"]
  CI -->|"Sync /cart/"| S3T["Object Storage (S3)<br/>Bucket /cart/"]
  S3S --> CDN["CDN Edge (CloudFront)<br/>HTTPS Static Delivery"]
  S3C --> CDN
  S3T --> CDN
  CDN --> BRW["User Browser"]
```

### 2. Các bước triển khai Micro-Frontends
1. **Đóng gói tĩnh độc lập:** Build từng MFE (`shell`, `catalog`, `cart`) thành tài nguyên tĩnh HTML/JS/CSS (kèm `remoteEntry.js` nếu dùng Module Federation).
2. **Đẩy lên Object Storage theo đường dẫn riêng:** Đồng bộ lên AWS S3 / MinIO theo từng thư mục `/shell/`, `/catalog/`, `/cart/` để cập nhật MFE nào chỉ đụng đúng thư mục đó.
3. **Cấu hình Cache & Xóa cache CDN:** Đặt cache ngắn (`no-cache`) cho file entry và chạy lệnh invalidate trên CloudFront CDN đúng đường dẫn vừa sửa.
4. **Kiểm tra vận hành:** Truy cập App Shell xác nhận toàn bộ các mảnh giao diện tải đúng phiên bản mới.

---
### 3. Ghi chú công cụ triển khai theo từng thành phần
- **Mã nguồn & Đóng gói:** Git, Node.js / Vite / Webpack Module Federation.
- **Lưu trữ file tĩnh:** AWS S3 (hoặc MinIO self-host) — không cần chạy container nặng cho giao diện tĩnh.
- **Phân phối toàn cầu:** AWS CloudFront / Cloudflare CDN phục vụ qua HTTPS.
- **Chạy thử cục bộ trong `shopmini-arch-lab`:** `micro-frontends/server.js` phục vụ 3 cổng độc lập (`:3010`, `:3011`, `:3012`).

### 4. Minh chứng Câu lệnh triển khai thực tế (`micro-frontends/deploy.sh`)
```text
$ cat micro-frontends/deploy.sh
#!/usr/bin/env bash
set -e
# 1. Đồng bộ riêng MFE Cart lên S3
aws s3 sync ./micro-frontends/cart s3://shopmini-mfe/cart/ --delete
# 2. Xóa cache CDN đúng đường dẫn /cart/ để người dùng nhận bản mới ngay
aws cloudfront create-invalidation --distribution-id DIST_ID --paths '/cart/remoteEntry.js'

# Kiểm thử chạy 3 MFE cục bộ trước khi đẩy lên S3/CDN:
$ npm run start:mfe
App Shell listening on http://localhost:3010
MFE Catalog listening on http://localhost:3011
MFE Cart listening on http://localhost:3012
```
