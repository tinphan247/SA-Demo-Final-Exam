# Câu 20: Góc nhìn Triển khai (LLM-based Agent)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 20

> **Đề bài:** Vẽ sơ đồ góc nhìn triển khai kèm công cụ triển khai từng thành phần của kiến trúc LLM-based Agent. Liệt kê các bước triển khai. (Nộp kèm: câu lệnh cần thiết hoặc giao diện công cụ trực tuyến để triển khai.)

---
### 1. Sơ đồ Góc nhìn Triển khai (LLM-based Agent)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  C["Web Client"] -->|"HTTP :3050"| GW["API Gateway / Rate-limit"]
  subgraph K8S["Kubernetes Cluster (k8s/agent-deployment.yaml)"]
    GW --> WK["langgraph-worker Pod (x2)<br/>MAX_STEPS=5"]
    SEC["K8s Secret: agent-secrets<br/>OPENAI_API_KEY"] -.->|"secretKeyRef"| WK
    WK --> MEM["Redis (:6379) & PostgreSQL (:5432)"]
    WK --> DOC["docs/policies.md / Qdrant"]
  end
  WK -->|"HTTPS"| LLM["LLM API (OpenAI)"]
  WK -.->|"Trace & Tokens"| OBS["Execution Trace UI (:3050) / LangSmith"]
```

### 2. Các bước triển khai hệ thống LLM-based Agent
1. **Dựng hạ tầng phụ thuộc:** Khởi chạy Redis (bộ nhớ ngắn hạn) và PostgreSQL (lưu trạng thái) qua `docker-compose.yml`.
2. **Bảo mật khóa API:** Tạo Kubernetes Secret `agent-secrets` chứa `OPENAI_API_KEY` (không hardcode trong code).
3. **Triển khai Worker Pod:** Áp dụng `k8s/agent-deployment.yaml` (chạy 2 replicas, giới hạn `MAX_STEPS=5`).
4. **Kiểm tra & Giám sát:** Gửi câu hỏi test qua `:3050/chat` và theo dõi bảng Execution Trace & Token Cost.

---
### 3. Minh chứng Câu lệnh triển khai & Giao diện Trace thực tế
**Câu lệnh triển khai (`k8s/agent-deployment.yaml`):**
```text
# 1. Khởi chạy Redis & PostgreSQL
$ docker compose up -d redis postgres

# 2. Tạo Secret API Key trên Kubernetes
$ kubectl create secret generic agent-secrets --from-literal=OPENAI_API_KEY=sk-...

# 3. Triển khai Agent Worker Pods (replicas: 2, MAX_STEPS: 5)
$ kubectl apply -f k8s/agent-deployment.yaml

# 4. Chạy thử cục bộ & xem Trace
$ npm run start:agent
LLM Agent Server listening on http://localhost:3050
```

**Giao diện Execution Trace & Token Cost thực tế (`http://localhost:3050`):**
![Giao diện Trace LLM Agent](screenshots/agent-ui.png)
