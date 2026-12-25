# 🤖 AI CHANGELOG & TRACKING LEDGER — BACKEND (`brse-academy-api`)

> **CHỈ THỊ BẮT BUỘC DÀNH CHO AI (AI INSTRUCTIONS):**
> - Trước khi kết thúc một task hoặc một buổi code, AI BẮT BUỘC phải mở file này và ghi lại log vào phần trên cùng (Latest first).
> - KHÔNG ĐƯỢC xóa lịch sử cũ.
> - Ghi rõ định dạng: Ngày tháng, Module tác động, Chi tiết thay đổi, và Bước tiếp theo.

---

## [2026-07-13] - AI Assistant Integration & Network Fixes
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** AI Assistant Module & Database
- **Changes:**
  - Hoàn tất **Task 9.1 & 9.2**: Tích hợp Google GenAI SDK (`@google/genai`) vào `AiService`. Viết prompt phân tích ngữ pháp, định nghĩa, ngữ cảnh IT cho thuật ngữ tiếng Nhật và ép kết quả trả về dạng JSON chuẩn.
  - Hoàn tất **Task 9.3**: Cài đặt `@nestjs/throttler` và cấu hình Rate Limiting (giới hạn 10 requests / 60s) cho endpoint `POST /ai/explain-spec` để chống spam API key.
  - Sửa lỗi nghiêm trọng (Network Error / ETIMEDOUT): Thêm cấu hình `ssl: true` và `rejectUnauthorized: false` vào `TypeOrmModule` để tương thích hoàn toàn với Neon Postgres, giúp backend khởi động thành công và mở cổng 3001.
- **Next Steps / Notes:**
  - Đã hoàn thành toàn bộ Phase 1 & 2 của MVP. Cần bổ sung API Key thực tế vào biến môi trường `GEMINI_API_KEY` để chức năng AI hoạt động thật.

## [2026-07-12] - Implement Animated Masonry Image Background
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** UI/UX (Landing Page)
- **Changes:**
  - Tích hợp tính năng ảnh nền chuyển động (Animated Masonry Grid Background) vào khu vực Hero Section của Landing Page.
  - Sử dụng 5 ảnh mẫu (`landing1` -> `landing5`) có sẵn trong thư mục `public` để render thành các cột chuyển động.
  - Áp dụng `framer-motion` kết hợp kỹ thuật lặp mảng (array duplication) để tạo ra hiệu ứng **Infinite Scroll** (cuộn vô tận) cực kỳ mượt mà.
  - Thiết kế background chạy nghiêng góc -12 độ (giống hình mẫu cung cấp) và có lớp Gradient mờ (opacity) bao phủ để đảm bảo Text chính vẫn nổi bật, không bị rối mắt.
- **Next Steps / Notes:**
  - Hiệu ứng hiện tại được tinh chỉnh ở mức tốc độ chậm (40s-55s/vòng lặp) để không gây nhức mắt người dùng.

## [2026-07-12] - Landing Page Animations & Light/Dark Theme Support
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** UI/UX & Theming
- **Changes:**
  - Cài đặt `framer-motion` cho Frontend để hỗ trợ các hiệu ứng animation mượt mà.
  - Viết lại `LandingPage` (`page.tsx`) áp dụng các hiệu ứng trượt (`fadeInUp`), hiệu ứng tuần tự (`staggerContainer`) và animation liên tục (`pulse/glow`) cho các khối nội dung.
  - Tái cấu trúc lại `globals.css` và `page.tsx` để hỗ trợ song song 2 giao diện Sáng (Light) và Tối (Dark).
  - Tinh chỉnh Dark mode sáng sủa hơn (`slate-900` thay vì `slate-950` cũ) và Light mode cực kỳ rực rỡ (`slate-50`).
- **Next Steps / Notes:**
  - Landing Page hiện tại cung cấp trải nghiệm rất cao cấp và mượt mà khi cuộn trang.

## [2026-07-12] - Redesign Auth UI & Enhance Session Management
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** Frontend Auth UI & Route Protection
- **Changes:**
  - Thiết kế lại toàn bộ giao diện Login/Register để đồng bộ với dark theme, glowing effect (màu Emerald) của Landing Page.
  - Xóa bỏ dữ liệu mock mặc định `demo@brsego.com` trên form Login để chuẩn bị cho kết nối DB thật.
  - Thêm logic bảo vệ route vào `MainLayout.tsx`:
    - Tự động kiểm tra token qua `localStorage` ở client-side.
    - Chặn UI render (tránh chớp màn hình) nếu chưa xác thực.
    - Bắt sự kiện `storage` để đồng bộ giữa các tab: nếu một tab bị đăng xuất/xóa token, các tab còn lại sẽ tự động làm mới và văng về trang chủ (`/`).
- **Next Steps / Notes:**
  - Người dùng có thể tiến hành tạo tài khoản (Register) và kiểm tra quá trình đồng bộ giữa các tab.

## [2026-07-12] - Clean Root Directory & Decouple Projects
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** Project Infrastructure
- **Changes:**
  - Xóa bỏ `package.json` và `node_modules` ở thư mục gốc (root) để loại bỏ cấu trúc chạy gộp (monorepo).
  - Từ nay, Backend và Frontend sẽ chạy hoàn toàn độc lập, tránh xung đột cache và port.
  - Xóa thành công thư mục cache `.next` bị kẹt của Frontend.
- **Next Steps / Notes:**
  - Người dùng cần mở 2 terminal riêng biệt, một cái truy cập thư mục Backend và chạy `npm run start:dev`, cái kia vào thư mục Frontend chạy `npm run dev`.


## [2026-07-12] - Fix Database Connectivity & TypeScript Errors
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** Database Connection & Testing
- **Changes:**
  - Thêm tham số `uselibpqcompat=true` vào chuỗi kết nối `DATABASE_URL` trong file `.env` để khắc phục lỗi kết nối Database (Neon.tech) và làm sạch console.
  - Sửa lỗi TypeScript `TS2339: Property 'getHello' does not exist` trong file `src/app.controller.spec.ts` do thay đổi endpoint mặc định thành `/health`.
- **Next Steps / Notes:**
  - Tiếp tục phát triển các module của Backend theo kế hoạch.

## [2026-07-12] - Database Connectivity, Seeding & SM-2 Algorithm (Module 12)
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** Database, Seeding & Flashcards API
- **Changes:**
  - Kết nối thành công DB trên Neon.tech (Task 2.5), TypeORM auto-sync tất cả các bảng.
  - Cập nhật **Task 2.6**: Viết và chạy Seeder chèn 20 từ N5 cơ bản + 15 thuật ngữ IT BrSEgo vào database.
  - Hoàn tất **Task 2.4**: Thêm entity `Quiz`.
  - Hoàn tất **Task 5.1 & 5.2**: Xây dựng DTO `ReviewVocabDto` và cài đặt logic thuật toán SM-2 trong `FlashcardsService` (tính interval, EF, count dựa trên quality).
  - Hoàn tất **Task 5.3 & 5.4**: Tạo `FlashcardsController` và các API GET `/flashcards/today`, POST `/flashcards/review`.
  - Đã import `FlashcardsModule` vào `AppModule`.
- **Next Steps / Notes:**
  - Ghép nối Frontend với Backend: Cập nhật `vocabService.ts` và `flashcardService.ts` trên Frontend để gọi thực tế lên Backend thay vì dùng Mock API.

## [2026-07-12] - Implement Module 1: Authentication (Phase 3 - Tasks 3.1 to 3.5)
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** Auth API
- **Changes:**
  - Hoàn tất **Task 3.1**: Cài đặt JWT, Passport, Bcrypt.
  - Hoàn tất **Task 3.2**: Viết `LoginDto`, `RegisterDto` với `class-validator`.
  - Hoàn tất **Task 3.3 & 3.4**: Tạo `AuthService` và `AuthController` mock logic login/register trả về JWT Token và User details (đồng bộ hoàn toàn với dữ liệu Frontend mong đợi).
  - Hoàn tất **Task 3.5**: Khởi tạo `JwtStrategy` và `JwtAuthGuard` để bảo vệ các route sau này.
- **Next Steps / Notes:**
  - Cần nối Database thực tế vào `AuthService` khi DB Neon.tech đã sẵn sàng.

## [2026-07-12] - Database Schema Entities (Phase 2 - Tasks 2.1, 2.2, 2.3)
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** Database Schema (TypeORM)
- **Changes:**
  - Hoàn tất **Task 2.1**: Tạo entity `User` và tách riêng `UserGamificationStat` để quản lý XP/Streak theo đúng ERD, sử dụng TypeORM relations (OneToOne).
  - Hoàn tất **Task 2.2**: Tạo entity `Vocabulary` chứa các thông tin song ngữ và đánh dấu `is_it_term` cho IT terms.
  - Hoàn tất **Task 2.3**: Tạo entity `UserVocabProgress` làm bảng trung gian lưu tham số thuật toán SM-2 (`easiness_factor`, `interval_days`, `next_review_date`). Đã gắn compound Index `['user_id', 'next_review_date']` chuẩn tối ưu truy vấn.
- **Next Steps / Notes:**
  - Viết Entity cho Quiz.
  - Sau khi có thông tin Database URL (Neon.tech), sẽ chạy `TypeORM sync/migration` và viết Seeder.

## [2026-07-12] - Implement Phase 1 Infrastructure & Config (Tasks 1.1 - 1.5)
- **AI Model / Author:** Antigravity (Gemini 3.1 Pro)
- **Module/Feature:** Infrastructure & Config (Backend)
- **Changes:**
  - Hoàn tất **Task 1.1**: Khởi tạo lại NestJS project chuẩn, cài đặt các package: `@nestjs/config`, `@nestjs/typeorm`, `typeorm`, `pg`, `class-validator`, `class-transformer`.
  - Hoàn tất **Task 1.2**: Tích hợp `ConfigModule` trong `app.module.ts` để xử lý biến môi trường.
  - Hoàn tất **Task 1.3 & 1.4**: Cấu hình `main.ts` bật `enableCors()` và set `GlobalPipes` cho class-validator.
  - Hoàn tất **Task 1.5**: Cấu hình endpoint `GET /health` trong `AppController` để Render có thể ping uptime.
  - Cập nhật script `dev:backend` tại root monorepo từ `dev` thành `start:dev` để chạy được NestJS bình thường.
- **Next Steps / Notes:**
  - Chuyển sang Phase 2 (Backend): Database Schema & Migration (Tạo các Entities).

## [2026-07-12] - Initialize NestJS Project & Documentation
- **AI Model / Author:** Initial Setup
- **Module/Feature:** Setup & Architecture
- **Changes:**
  - Khởi tạo cấu trúc dự án NestJS (TypeScript) theo chuẩn Modular Architecture.
  - Setup thư mục tracking `.docs/` cho AI và dev.
  - Thêm module `health` và endpoint `/health` trả về status 200 OK để phục vụ UptimeRobot chống ngủ đông trên Render.
  - Cấu hình file `.env.example` với các biến chuẩn: `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `PORT`.
- **Next Steps / Notes:**
  - Setup kết nối PostgreSQL (Neon.tech) bằng TypeORM/Prisma.
  - Thiết kế Database Schema cho Giai đoạn MVP 1 (User, Vocab, FlashcardProgress).