# Câu 10: Góc nhìn Triển khai (Event Sourcing)

**Họ tên:** ........................................ | **MSSV:** .................... | **Mã câu:** Câu 10

> **Đề bài:** Vẽ sơ đồ góc nhìn triển khai kèm công cụ triển khai từng thành phần Event Sourcing. Liệt kê các bước triển khai. (Nộp kèm: câu lệnh cần thiết hoặc giao diện công cụ trực tuyến để triển khai.)

---
### 1. Sơ đồ Góc nhìn Triển khai (Event Sourcing)
```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
  C["Client Browser"] -->|"HTTP :3020"| APP["ES Server Container<br/>event-sourcing/server.js"]
  subgraph INFRA["Docker Compose Infrastructure (docker-compose.yml)"]
    APP -->|"SQL INSERT (:5432)"| PG["PostgreSQL 16<br/>init: event-sourcing/schema.sql"]
    PG -.->|"Outbox / CDC"| KFK["Apache Kafka (:9092)<br/>KRaft Mode"]
    KFK -->|"Consume"| PRJ["Projector Worker"]
    PRJ -->|"Upsert"| RDS["Redis (:6379) / Read DB"]
  end
```

### 2. Các bước triển khai hệ thống Event Sourcing
1. **Dựng hạ tầng dữ liệu bền vững (Stateful):** Khởi chạy PostgreSQL (lưu Event Store có volume bền vững), Kafka và Redis qua `docker-compose.yml`.
2. **Khởi tạo lược đồ lưu trữ:** Tự động nạp `event-sourcing/schema.sql` để tạo bảng `events` (ràng buộc `UNIQUE(stream_id, version)`) và bảng `snapshots`.
3. **Triển khai dịch vụ xử lý (Stateless):** Chạy `event-sourcing/server.js` (hoặc container API + Projector).
4. **Kiểm tra vận hành:** Gửi lệnh tạo đơn, kiểm tra số lượng bản ghi `eventsCount` và thử `POST /replay`.

---
### 3. Ghi chú công cụ triển khai từng thành phần
- **Event Store:** PostgreSQL 16 (`docker-compose.yml` service `postgres`, port `5432`, mount `schema.sql`).
- **Message Broker:** Apache Kafka 3.8 KRaft (`docker-compose.yml` service `kafka`, port `9092`).
- **Cache / Read Store:** Redis 7 Alpine (`docker-compose.yml` service `redis`, port `6379`).
- **Ứng dụng:** Node.js 22 (`event-sourcing/server.js`, port `3020`).

### 4. Minh chứng Câu lệnh triển khai thực tế
```text
# 1. Khởi chạy PostgreSQL (tự chạy schema.sql), Kafka và Redis
$ docker compose up -d postgres kafka redis

# 2. Kiểm tra cấu trúc bảng đã tạo trong PostgreSQL
$ type event-sourcing\schema.sql
CREATE TABLE IF NOT EXISTS events (... UNIQUE (stream_id, version));
CREATE TABLE IF NOT EXISTS snapshots (... PRIMARY KEY (stream_id, version));

# 3. Khởi chạy máy chủ Event Sourcing & kiểm tra API
$ npm run start:es
Event Sourcing Server listening on http://localhost:3020
```
