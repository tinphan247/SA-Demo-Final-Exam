# Câu 14: Góc nhìn Triển khai (Event-Driven)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 14

> **Đề bài:** Vẽ sơ đồ góc nhìn triển khai kèm công cụ triển khai từng thành phần Event-Driven. Liệt kê các bước triển khai. (Nộp kèm: câu lệnh cần thiết hoặc giao diện công cụ trực tuyến để triển khai.)

---
### 1. Sơ đồ Góc nhìn Triển khai (Event-Driven)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  C["Browser Client"] -->|"HTTP :3030"| APP["EDA App Server<br/>event-driven/server.js"]
  subgraph DOCKER["Docker Compose Network (docker-compose.yml)"]
    APP -->|"TCP :9092"| KFK["Apache Kafka 3.8 (KRaft)<br/>Controller + Broker"]
    KFK -->|"Consume"| CG["Consumer Group<br/>notify-group"]
    PROM["Prometheus (:9090)"] -.->|"Scrape /metrics"| APP
  end
```

### 2. Các bước triển khai hệ thống Event-Driven
1. **Khởi chạy Kafka Broker (KRaft mode):** Dùng `docker-compose.yml` chạy image `apache/kafka:3.8.0` (không cần Zookeeper riêng), mở cổng `9092`.
2. **Tạo Topic chính & Topic DLQ:** Khai báo `order.events` và `order.events.dlq`.
3. **Triển khai Producer & Consumer:** Chạy `npm run start:eda` (`:3030`) hoặc đóng gói container kết nối vào broker.
4. **Kết nối giám sát:** Cấu hình Prometheus quét `/metrics` (`kafka_consumergroup_lag`, `kafka_dlq_messages_total`).

---
### 3. Ghi chú công cụ triển khai
- **Message Broker:** `apache/kafka:3.8.0` (KRaft mode: `KAFKA_PROCESS_ROLES: broker,controller`).
- **Ứng dụng EDA:** Node.js 22 (`event-driven/server.js`).
- **Giám sát:** Prometheus (`:9090`) & Grafana (`:3300`).

### 4. Minh chứng Câu lệnh triển khai thực tế
```text
# 1. Khởi chạy Kafka KRaft & Prometheus bằng Docker Compose
$ docker compose up -d kafka prometheus grafana

# 2. Tạo topic chính và DLQ trên container Kafka
$ docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --create --topic order.events --partitions 3 --replication-factor 1 --bootstrap-server localhost:9092
$ docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --create --topic order.events.dlq --partitions 1 --replication-factor 1 --bootstrap-server localhost:9092

# 3. Khởi chạy EDA Server cục bộ kiểm thử
$ npm run start:eda
EDA Server listening on http://localhost:3030
```
