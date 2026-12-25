# 📋 CURRENT TODO LIST (MVP - Phase 1)

> **Hướng dẫn:** Đánh dấu `[x]` khi hoàn thành task. Khi ra lệnh cho AI, hãy bảo AI: *"Hãy làm task số [X] trong file TODO.md"*.

---

### 🔧 1. Hạ tầng & Cấu hình (Infrastructure & Config)
- [x] **Task 1.1:** Cài đặt các package bắt buộc: `@nestjs/config`, `@nestjs/typeorm` (hoặc `@prisma/client`), `typeorm`, `pg` (Postgres driver), `class-validator`, `class-transformer`.
- [x] **Task 1.2:** Cấu hình `ConfigModule` trong `app.module.ts` để đọc file `.env` (`DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`).
- [x] **Task 1.3:** Setup CORS trong `main.ts` cho phép Frontend Vercel gọi API không bị chặn.
- [x] **Task 1.4:** Cấu hình Global Validation Pipe trong `main.ts` (`app.useGlobalPipes(new ValidationPipe({ whitelist: true }));`).
- [x] **Task 1.5:** Kiểm tra endpoint `/health` hoạt động tốt (trả về JSON `{ status: 'OK' }`).

---

### 🗄️ 2. Database Schema & Migration (PostgreSQL trên Neon)
- [x] **Task 2.1:** Tạo Entity/Model `User` (`id`, `email`, `password_hash`, `full_name`, `role`, `streak_days`, `created_at`).
- [x] **Task 2.2:** Tạo Entity/Model `Vocabulary` (`id`, `kanji`, `hiragana`, `romaji`, `meaning_vi`, `example_jp`, `example_vi`, `lesson_id`, `is_it_term`).
- [x] **Task 2.3:** Tạo Entity/Model `UserVocabProgress` cho SM-2 (`user_id`, `vocab_id`, `repetition_count`, `interval_days`, `easiness_factor`, `next_review_date`).
- [x] **Task 2.4:** Tạo Entity/Model `Quiz` (`id`, `lesson_id`, `question`, `options`, `correct_answer`, `explanation`).
- [x] **Task 2.5:** Chạy Migration/Sync để tạo các bảng này trên Database của Neon.tech.
- [x] **Task 2.6:** Viết Seeder tạo 20 từ vựng N5 cơ bản + 15 thuật ngữ IT mẫu để test.

---

### 🔐 3. Module 1: Authentication (Auth API)
- [x] **Task 3.1:** Cài đặt `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`.
- [x] **Task 3.2:** Viết DTO `RegisterDto` và `LoginDto` (có validate email, độ dài password).
- [x] **Task 3.3:** Viết `AuthService` (hàm hash password bằng bcrypt, hàm generate JWT token).
- [x] **Task 3.4:** Viết `AuthController` cho 2 route `POST /auth/register` và `POST /auth/login`.
- [x] **Task 3.5:** Viết `JwtAuthGuard` để bảo vệ các endpoint cần đăng nhập.

---

### 📚 4. Module 5: Vocabulary API
- [x] **Task 4.1:** Viết `VocabService` với hàm `findAll(lessonId, searchKeyword)` sử dụng query builder của Postgres (`ILIKE` để tìm kiếm gần đúng).
- [x] **Task 4.2:** Viết `VocabController` với route `GET /vocab` (bảo vệ bằng `JwtAuthGuard`).

---

### 🃏 5. Module 12: Spaced Repetition (SM-2 Algorithm API)
- [x] **Task 5.1:** Viết DTO `ReviewVocabDto` nhận `vocabId` và `quality` (Điểm từ 0 đến 5, hoặc 3 mức: 1=Khó, 3=Nhớ, 5=Dễ).
- [x] **Task 5.2:** Viết logic thuật toán SuperMemo 2 (SM-2) trong `FlashcardService`:
  - *Công thức tính:* Cập nhật `easiness_factor` (EF mới), `interval_days` (số ngày ôn tiếp theo) và cộng ngày hiện tại với `interval` để ra `next_review_date`.
- [x] **Task 5.3:** Viết route `GET /flashcards/today` (lấy các từ có `next_review_date <= TODAY` của user đang login).
- [x] **Task 5.4:** Viết route `POST /flashcards/review` để nhận đánh giá và cập nhật tiến độ vào DB.

---

### 📝 6. Module 3: Quiz API (Bổ sung Phase 1)
- [x] **Task 6.1:** Viết `QuizService` với hàm `getRandomQuizzes(limit)` để lấy danh sách câu hỏi trắc nghiệm ngẫu nhiên.
- [x] **Task 6.2:** Viết `QuizController` với route `GET /quizzes/random` để cung cấp data cho UI ôn tập.
- [x] **Task 6.3:** Viết hàm `submitQuizResult` để chấm điểm và cộng XP (Thay bằng `gamification/add-xp`).
- [x] **Task 6.4:** Cập nhật file Seeder nạp thêm 10 câu hỏi trắc nghiệm mẫu (Multiple Choice) vào bảng `quizzes`.

---

### 🏆 7. Gamification & Dashboard (Bổ sung Phase 1)
- [x] **Task 7.1:** Viết route `GET /gamification/stats` để trả về tổng XP, số ngày Streak, tiến độ học tập của User hiện tại.
- [x] **Task 7.2:** Nối API Gamification lên trang chủ Dashboard (`/dashboard`) trên Frontend để hiển thị real-time số liệu của học viên.

---

### 📄 8. Module 2: BrSE Training (Spec Reading) - **PHASE 2 START**
- [x] **Task 8.1:** Tạo Entity/Model `SpecDocument` (`id`, `title`, `content_jp`, `content_vi`, `project_type`, `difficulty`).
- [x] **Task 8.2:** Viết `SpecService` và `SpecController` (API lấy danh sách Spec và chi tiết 1 Spec).
- [x] **Task 8.3:** Viết Seeder tạo 1 tài liệu Spec mẫu (ví dụ: Spec màn hình Login).
- [x] **Task 8.4:** Frontend: Xây dựng UI `SpecReader` (giao diện chia đôi màn hình: tiếng Nhật bên trái, tiếng Việt bên phải, giống UI thiết kế trong PRD).

---

### 🤖 9. Module 4: AI Assistant (Contextual Chatbot)
- [x] **Task 9.1:** Đăng ký API Key (OpenAI hoặc Gemini) và thiết lập biến môi trường.
- [x] **Task 9.2:** Viết `AiService` nhận đoạn text bôi đen từ Frontend và gửi prompt phân tích ngữ pháp/IT.
- [x] **Task 9.3:** Viết `AiController` (`POST /ai/explain`) với Rate Limiting cơ bản.
- [x] **Task 9.4:** Frontend: Tích hợp Sidebar Chatbot AI trong giao diện `SpecReader`.