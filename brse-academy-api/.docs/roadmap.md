---

### 3. `roadmap.md`
*(Lộ trình phát triển API và Database theo từng giai đoạn, giúp AI hiểu logic nào cần ưu tiên xử lý trước).*

```markdown
# 🗺️ BACKEND ROADMAP (MoSCoW & 5 Phases)

---

## 🟢 Giai đoạn 0: Setup & Chuẩn bị (Hiện tại)
- [x] Khởi tạo NestJS project + TypeScript.
- [x] Tạo endpoint `/health` phục vụ UptimeRobot ping giữ server sống.
- [ ] Setup kết nối Neon PostgreSQL thông qua ORM (TypeORM / Prisma).
- [ ] Thiết kế và chạy migration cho Schema DB ban đầu.

---

## 🟢 Giai đoạn 1: MVP Core API (6 - 10 tuần)
*Mục tiêu: Cung cấp đủ API cho Frontend chạy các tính năng lõi (Auth, Vocab, Flashcard SM-2, Quiz).*

- **Module 1 (Auth API):**
  - [ ] `POST /api/auth/register` (Hash password bằng bcrypt, tạo user).
  - [ ] `POST /api/auth/login` (Trả về JWT Access Token).
  - [ ] `GET /api/auth/me` (Lấy thông tin user đang đăng nhập qua Token).
- **Module 5 (Vocabulary API):**
  - [ ] `GET /api/vocab?lessonId=X&search=Y` (Lấy danh sách từ, hỗ trợ tìm kiếm theo Kanji/Romaji/Nghĩa).
  - [ ] `POST /api/vocab` (Chỉ Admin - Thêm từ vựng mới).
- **Module 12 (Flashcards API & Thuật toán SM-2):**
  - [ ] `GET /api/flashcards/today` (Lấy danh sách các từ vựng đến hạn ôn tập trong ngày theo `next_review_date`).
  - [ ] `POST /api/flashcards/review` (Nhận đánh giá Khó/Nhớ/Dễ $\rightarrow$ Chạy thuật toán SM-2 cập nhật `interval` và `easiness_factor`).
- **Module 13 (Quizzes API):**
  - [ ] `GET /api/quizzes?lessonId=X` (Lấy câu hỏi trắc nghiệm / điền từ theo bài học).
  - [ ] `POST /api/quizzes/submit` (Nhận câu trả lời, chấm điểm, trả về kết quả).
- **Module 2 (Dashboard API):**
  - [ ] `GET /api/users/progress` (Tính toán streak ngày học, tổng số từ đã thuộc).

---

## 🟡 Giai đoạn 2: Khác biệt hoá BrSE Content & AI (8 - 12 tuần)
- **Module 17 (BrSE Training API - USP):**
  - [ ] `GET /api/brse/specs` (Lấy danh sách các bài đọc hiểu tài liệu đặc tả IT Spec).
  - [ ] `GET /api/brse/templates` (Lấy các mẫu Email business IT Nhật - Việt).
- **Module 14 (AI Assistant API):**
  - [ ] `POST /api/ai/explain` (Kết nối OpenAI/Claude API để giải thích ngữ pháp/từ vựng trong ngữ cảnh Spec).
  - [ ] *Optimization:* Xây dựng bảng `ai_cache` trong PostgreSQL để lưu kết quả các câu hỏi phổ biến, giảm chi phí gọi API.

---

## 🟠 Giai đoạn 3 & 4: Active Skills, Gamification & Scale
- **Listening/Speaking:** Tích hợp Whisper API để nhận audio từ FE $\rightarrow$ chuyển thành text và chấm điểm.
- **Gamification:** API cộng điểm XP, cập nhật level, tính bảng xếp hạng (Leaderboard).
- **Performance:** Thêm Redis Cache và Indexing cho DB khi lượng user vượt 500+.