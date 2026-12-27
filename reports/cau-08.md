# Câu 8: Kiến trúc JAMstack — Chất lượng & Góc nhìn Logic

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 8

> **Đề bài:** Liệt kê đặc tính chất lượng & cách kiểm tra. Vẽ sơ đồ góc nhìn logic kèm công cụ cho kiến trúc JAMstack. (Nộp kèm: giao diện hệ thống, cây thư mục mã nguồn hệ thống.)

---
### 1. Đặc tính chất lượng & Cách kiểm tra
| Đặc tính chất lượng | Phương pháp & Công cụ kiểm tra |
|---|---|
| Tốc độ phản hồi & SEO | Trang HTML nướng sẵn đạt TTFB thấp; kiểm tra bằng Google Lighthouse & `curl -I`. |
| Bảo mật cao | Không lộ kết nối DB trực tiếp ở trang đọc; kiểm tra không có bề mặt tấn công SQLi trên trang tĩnh. |
| Khả năng chịu tải | File tĩnh đặt trên CDN Edge chịu hàng nghìn truy vấn đồng thời (test bằng `load-test.js` / k6). |

### 2. Sơ đồ Góc nhìn Logic (JAMstack: JavaScript + APIs + Markup)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  subgraph BUILD["Pha 1: Build Time (jamstack/build.js)"]
    CMS["Headless Data<br/>jamstack/content/products.json"] --> SSG["Static Generator<br/>Node.js build.js"]
    SSG -->|"Sinh sẵn HTML"| OUT["Markup Tĩnh<br/>jamstack/out/*.html"]
  end
  subgraph RUNTIME["Pha 2: Runtime (Browser)"]
    OUT -->|"CDN Edge HTTPS"| BRW["Browser (JavaScript)<br/>Hiển thị ngay"]
    BRW -->|"Thao tác động (Đặt hàng)"| API["Backend APIs<br/>order-service (:3001)"]
  end
```

---
### 3. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện trang chủ tĩnh JAMstack (`jamstack/out/index.html`):**
![Giao diện JAMstack Static](screenshots/jamstack.png)

**Cây thư mục mã nguồn & Kết quả build tĩnh thực tế:**
```text
jamstack/
├── content/products.json     # Dữ liệu sản phẩm (giả lập Headless CMS)
├── build.js                  # Trình sinh HTML tĩnh (SSG)
└── out/
    ├── index.html            # Trang chủ tĩnh đẩy lên CDN
    └── products/
        ├── ao-thun-basic.html
        └── quan-jeans-slim.html

$ npm run build:jamstack
JAMstack static build complete -> jamstack/out/ (3 HTML files)
```
