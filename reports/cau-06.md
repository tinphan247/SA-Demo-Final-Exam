# Câu 6: Micro-Frontends — Chất lượng, Logic, Kết hợp & Giao tiếp

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 6

> **Đề bài:** Liệt kê đặc tính chất lượng & cách kiểm tra. Vẽ góc nhìn logic kèm công cụ. Giải thích cách kết hợp và giao tiếp giữa các giao diện. (Nộp kèm: giao diện một số Micro-Frontend, giao diện tổng hợp toàn hệ thống.)

---
### 1. Đặc tính chất lượng & Cách kiểm tra
| Đặc tính chất lượng | Phương pháp & Công cụ kiểm tra |
|---|---|
| Tự chủ & triển khai độc lập | Chạy riêng `micro-frontends/catalog` (:3011) và `cart` (:3012) không phụ thuộc nhau. |
| Cô lập lỗi giao diện | Hỏng hoặc tắt 1 MFE con không làm sập thanh điều hướng của `App Shell (:3010)`. |
| Hiệu năng tải trang | Đo bằng Lighthouse (LCP, TTI) và kiểm tra kích thước bundle không trùng lặp. |
| Tương thích giao tiếp | Kiểm thử E2E bấm "+ Thêm vào giỏ" ở Catalog -> badge và danh sách ở Cart tự cập nhật. |

### 2. Góc nhìn Logic, Cách kết hợp & Giao tiếp
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  U["Browser User"] --> SHL["App Shell Host (:3010)<br/>micro-frontends/shell/index.html"]
  SHL -->|"Runtime Composition"| CAT["MFE Catalog (:3011)<br/>catalog/index.html"]
  SHL -->|"Runtime Composition"| CRT["MFE Cart (:3012)<br/>cart/index.html"]
  CAT -->|"postMessage CART_ADD"| SHL
  SHL -->|"CustomEvent + CART_SYNC"| CRT
```
- **Cách kết hợp (Composition):** Kết hợp tại trình duyệt (Client-side Runtime Composition) thông qua App Shell (`:3010`) nạp độc lập `Catalog (:3011)` và `Cart (:3012)`.
- **Cách giao tiếp:** Giao tiếp lỏng qua sự kiện trình duyệt (`window.postMessage` và `CustomEvent('CART_ADD')`); hai MFE không import code trực tiếp của nhau.

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện từng Micro-Frontend độc lập (`:3011` & `:3012`):**

| MFE Catalog (:3011) | MFE Cart (:3012) |
|---|---|
| ![MFE Catalog](screenshots/mfe-catalog.png) | ![MFE Cart](screenshots/mfe-cart.png) |

**Giao diện tổng hợp toàn hệ thống — App Shell (`http://localhost:3010`):**
![App Shell tổng hợp](screenshots/mfe-shell.png)

```text
# Lệnh khởi chạy đồng thời cả 3 server độc lập:
$ npm run start:mfe
App Shell listening on http://localhost:3010 | MFE Catalog :3011 | MFE Cart :3012
```
