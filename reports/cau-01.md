# Câu 1: Đặc tính chất lượng & Góc nhìn triển khai (Microservices)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 1

> **Đề bài:** Liệt kê đặc tính chất lượng mong muốn, công cụ & bước kiểm tra. Vẽ sơ đồ góc nhìn triển khai kèm công cụ và liệt kê các bước triển khai hệ thống. (Nộp kèm: giao diện hệ thống, câu lệnh kiểm tra chất lượng, câu lệnh triển khai.)

---
### 1. Đặc tính chất lượng mong muốn, Công cụ & Bước kiểm tra
| Đặc tính chất lượng | Công cụ trong dự án | Các bước kiểm tra thực tế |
|---|---|---|
| Khả năng mở rộng (Scalability) | `tests/load-test.js` (hoặc k6) | Chạy 20 luồng đồng thời bắn 200 request `POST /orders`, đo RPS và độ trễ P95. |
| Cô lập lỗi (Fault Isolation) | `services/run-all.js` / `kubectl` | Tắt dịch vụ phụ `notify-service (:3004)`, gửi `POST /orders` kiểm tra đơn vẫn trả `201 Created`. |
| Triển khai độc lập (Deployability) | Docker + `k8s/*.yaml` | Sửa và build lại riêng `services/order/Dockerfile` mà không ảnh hưởng Payment/Inventory. |
| Khả năng bảo trì (Maintainability) | `node --test` | Chạy unit test độc lập từng service (`order.test.js`, `voucher.test.js`). |

### 2. Sơ đồ Góc nhìn Triển khai (Deployment View)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  C["Client / Browser<br/>HTTP/JSON"] -->|":8080"| GW["NGINX API Gateway<br/>gateway/nginx.conf"]
  subgraph K8S["Docker Compose / Kubernetes Cluster (k8s/*.yaml)"]
    GW -->|"/api/orders"| ORD["order-service (:3001)<br/>Node.js + Dockerfile"]
    ORD -->|"HTTP POST /charge"| PAY["payment-service (:3002)<br/>Node.js"]
    ORD -->|"HTTP POST /reserve"| INV["inventory-service (:3003)<br/>Node.js"]
    ORD -.->|"Fire-and-forget /notify"| NTF["notify-service (:3004)<br/>Node.js"]
    PROM["Prometheus (:9090)<br/>observability/prometheus.yml"] -.->|"Scrape /metrics"| ORD
  end
```

---
### 3. Các bước triển khai hệ thống (Theo góc nhìn triển khai)
1. **Đóng gói Container:** Build Docker image cho từng dịch vụ từ `services/*/Dockerfile` (Node 22 Alpine).
2. **Khởi chạy hạ tầng & dịch vụ:** Chạy `docker compose up -d` để dựng NGINX Gateway (`:8080`), các dịch vụ (`:3001`–`:3005`), PostgreSQL, Redis, Kafka, Prometheus (`:9090`) và Grafana (`:3300`).
3. **Triển khai Kubernetes (môi trường cluster):** Áp dụng manifest trong `k8s/` (`order-deployment.yaml`, `hpa.yaml`, `voucher-deployment.yaml`) bằng `kubectl apply -f k8s/`.
4. **Kiểm tra sau triển khai:** Chạy `npm test` và `npm run loadtest` xác nhận P95, RPS và tính cô lập lỗi.

### 4. Minh chứng thực tế từ `shopmini-arch-lab`
**Giao diện hệ thống (`http://localhost:3001`):**
![Giao diện Order Service](screenshots/ms-order.png)

**Câu lệnh & Kết quả kiểm tra chất lượng + triển khai:**
```text
$ npm test
pass 3 | fail 0 (order.test.js, voucher.test.js)

$ npm run loadtest
Target: http://localhost:3001/orders
Requests: 200 (OK: 98, Fail: 102)
Duration: 1812.1ms | RPS: 110.4
Latency P95: 354.86ms
(Ghi chú: kho AO-01 ban đầu có 100 SP, trừ 2 ở đơn đầu còn 98 -> 98 request OK, 102 request trả 409 Out of stock)

$ docker compose up -d
$ kubectl apply -f k8s/
```
