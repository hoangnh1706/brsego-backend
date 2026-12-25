# 🔌 REST API SPECIFICATION (MVP Core - Phase 1)

Tài liệu này đặc tả danh sách các API endpoints, cấu trúc Request Body và Response JSON chuẩn của Backend **BrSE Academy**.

- **Base URL (Production):** `https://brse-academy-api.onrender.com/api`
- **Base URL (Local Dev):** `http://localhost:3000/api`
- **Authentication:** Header `Authorization: Bearer <JWT_ACCESS_TOKEN>`

---

## 🏥 0. System Health (Cho UptimeRobot ping)

### `GET /health`
- **Mô tả:** Kiểm tra trạng thái server, giữ cho Render free tier không bị ngủ đông.
- **Auth required:** `No`
- **Response (200 OK):**
```json
{
  "status": "OK",
  "timestamp": "2026-07-12T07:43:05.000Z"
}