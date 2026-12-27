# Câu 3: Góc nhìn Bảo mật & Góc nhìn Mở rộng (Microservices)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 3

> **Đề bài:** Vẽ sơ đồ góc nhìn bảo mật (kèm công cụ) và sơ đồ góc nhìn mở rộng (kèm công cụ) cho Microservices. (Nộp kèm: giao diện bảo mật, câu lệnh thiết lập & thực hiện mở rộng.)

---
### 1. Góc nhìn Bảo mật (Security View)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  U["Client<br/>HTTPS"] --> GW["NGINX Gateway (:8080)<br/>limit_req 20r/s · burst=40"]
  GW -->|"Header X-Request-Id"| ORD["Order Pod (:3001)<br/>k8s Deployment"]
  ORD -->|"Internal Network"| PAY["Payment Pod (:3002)"]
  SEC["K8s Secret<br/>(agent-secrets / DB Env)"] -.->|"Inject Env"| ORD
```
- **Tầng biên (Gateway):** `gateway/nginx.conf` giới hạn tốc độ `20 req/s` (`burst=40`) chống quá tải/spam, gắn `X-Request-Id` truy vết, kết hợp xác thực JWT trước khi định tuyến.
- **Tầng bí mật (Secrets):** Không lưu mật khẩu/API Key trong mã nguồn; sử dụng biến môi trường hoặc `secretKeyRef` của Kubernetes (`k8s/agent-deployment.yaml`).

### 2. Góc nhìn Mở rộng (Scaling View)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  T["Flash Sale Traffic<br/>load-test.js"] --> LB["NGINX Load Balancer<br/>:8080"]
  HPA["Kubernetes HPA<br/>k8s/hpa.yaml<br/>CPU > 70%: 2 -> 10 Pods"] -.->|"Auto-scale"| PODS["order-service Pods<br/>Stateless Replicas"]
  LB --> PODS
  PODS --> DB["PostgreSQL / Redis<br/>docker-compose.yml"]
```

---
### 3. Giải thích cơ chế Bảo mật & Mở rộng trong thực tế
- **Stateless Pods:** `services/order/index.js` được thiết kế không lưu phiên người dùng cục bộ, cho phép `k8s/hpa.yaml` tự động nhân bản từ `minReplicas: 2` lên `maxReplicas: 10` khi CPU vượt 70%.
- **Phân tách tài nguyên:** Giới hạn `requests (100m CPU, 128Mi RAM)` và `limits (500m CPU, 256Mi RAM)` trong `k8s/order-deployment.yaml` để HPA tính phần trăm CPU chính xác.

### 4. Minh chứng thực tế từ `shopmini-arch-lab`
**Cấu hình thực tế (`gateway/nginx.conf` & `k8s/hpa.yaml`):**
```text
# gateway/nginx.conf
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;
location /api/orders { limit_req zone=api_limit burst=40 nodelay; proxy_pass http://order-service:3001/orders; }

# k8s/hpa.yaml: minReplicas: 2 | maxReplicas: 10 | averageUtilization: 70
```

**Câu lệnh thiết lập, thực hiện mở rộng & Kiểm thử tải:**
```text
$ kubectl apply -f k8s/order-deployment.yaml -f k8s/hpa.yaml
$ kubectl autoscale deployment order-service --cpu-percent=70 --min=2 --max=10 -n shopmini
$ kubectl scale deployment order-service --replicas=6 -n shopmini

$ npm run loadtest
Target: http://localhost:3001/orders
Requests: 200 (OK: 98, Fail: 102)
Duration: 1812.1ms | RPS: 110.4
Latency P95: 354.86ms
```
*(Ghi chú ảnh giao diện bảo mật: chụp màn hình cấu hình rate-limit hoặc trang đăng nhập/chặn 401/403 từ bài thực hành.)*
