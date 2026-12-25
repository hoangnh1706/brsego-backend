# 🗄️ DATABASE SCHEMA SPECIFICATION (PostgreSQL / Neon.tech)

Tài liệu này mô tả chi tiết cấu trúc các bảng (Tables), kiểu dữ liệu và mối quan hệ (Relationships) trong hệ thống **BrSE Academy** cho Giai đoạn MVP Core (Phase 1) và chuẩn bị cho Phase 2.

---

## 1. Entity-Relationship Overview (ERD Tóm tắt)
- `users` (1) ──< (N) `user_vocab_progress` (N) >── (1) `vocabularies`
- `lessons` (1) ──< (N) `vocabularies`
- `lessons` (1) ──< (N) `quizzes`

---

## 2. Chi tiết cấu trúc các bảng (Table Definitions)

### 👤 1. Bảng `users` (Quản lý học viên & tài khoản)
Lưu trữ thông tin người dùng, phục vụ Authentication (Module 1) và Dashboard (Module 2).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Khóa chính |
| `email` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | Email đăng nhập |
| `password_hash`| `VARCHAR(255)` | `NOT NULL` | Mật khẩu đã mã hóa (Bcrypt) |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Họ và tên người dùng |
| `role` | `VARCHAR(20)` | `DEFAULT 'STUDENT'` | Quyền: `'STUDENT'`, `'ADMIN'` |
| `streak_days` | `INT` | `DEFAULT 0` | Số ngày học liên tiếp |
| `last_active_date`| `DATE` | `NULL` | Ngày học gần nhất (để tính streak) |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Thời gian tạo tài khoản |

---

### 📖 2. Bảng `lessons` (Bài học / Topic)
Gom nhóm từ vựng và bài tập theo chủ đề (Ví dụ: "JLPT N5 - Bài 1", "IT Spec Reading 1").

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PK` | Khóa chính tự tăng |
| `title` | `VARCHAR(200)` | `NOT NULL` | Tên bài học |
| `level` | `VARCHAR(50)` | `NOT NULL` | Cấp độ: `'N5'`, `'N4'`, `'BRSE_BASIC'` |
| `description` | `TEXT` | `NULL` | Mô tả ngắn gọn về bài học |

---

### 📚 3. Bảng `vocabularies` (Kho từ vựng & Thuật ngữ IT - Module 5 & 17)
Lưu trữ từ vựng tiếng Nhật thông thường và chuyên ngành BrSE (IT Terms).

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PK` | Khóa chính |
| `lesson_id` | `INT` | `FK -> lessons(id)`| Thuộc bài học nào |
| `kanji` | `VARCHAR(100)` | `NOT NULL` | Chữ Hán (hoặc từ Romaji nếu là ngoại lai)|
| `hiragana` | `VARCHAR(100)` | `NOT NULL` | Cách đọc Hiragana / Furigana |
| `meaning_vi` | `VARCHAR(255)` | `NOT NULL` | Nghĩa tiếng Việt |
| `example_jp` | `TEXT` | `NULL` | Câu ví dụ tiếng Nhật (ngữ cảnh IT) |
| `example_vi` | `TEXT` | `NULL` | Bản dịch câu ví dụ |
| `is_it_term` | `BOOLEAN` | `DEFAULT FALSE` | `TRUE` nếu là từ chuyên ngành BrSE/IT |

---

### 🃏 4. Bảng `user_vocab_progress` (Thuật ngữ Spaced Repetition SM-2 - Module 12)
Bảng trung gian lưu tiến độ học từng từ vựng của từng học viên theo thuật toán SuperMemo 2.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()`| Khóa chính |
| `user_id` | `UUID` | `FK -> users(id), NOT NULL` | Identifier của học viên |
| `vocab_id` | `INT` | `FK -> vocabularies(id)`| Identifier của từ vựng |
| `repetition_count`| `INT` | `DEFAULT 0` | Số lần ôn tập đúng liên tiếp |
| `interval_days` | `INT` | `DEFAULT 1` | Số ngày cho đến lần ôn tiếp theo |
| `easiness_factor` | `FLOAT` | `DEFAULT 2.5` | Hệ số độ dễ (EF) của thuật toán SM-2|
| `next_review_date`| `DATE` | `DEFAULT CURRENT_DATE` | Ngày cần hiển thị lại trên Flashcard |

> **Lưu ý Index:** Cần tạo composite index `INDEX(user_id, next_review_date)` trên bảng này để query danh sách từ vựng cần ôn trong ngày (`GET /flashcards/today`) đạt tốc độ $< 10\text{ms}$.

---

### ❓ 5. Bảng `quizzes` (Ngân hàng câu hỏi Quiz - Module 13)
Lưu câu hỏi trắc nghiệm và điền vào chỗ trống.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PK` | Khóa chính |
| `lesson_id` | `INT` | `FK -> lessons(id)`| Thuộc bài học nào |
| `question` | `TEXT` | `NOT NULL` | Nội dung câu hỏi |
| `options` | `JSONB` | `NOT NULL` | Mảng 4 đáp án: `["A", "B", "C", "D"]` |
| `correct_answer`| `VARCHAR(100)` | `NOT NULL` | Đáp án đúng |
| `explanation` | `TEXT` | `NULL` | Giải thích vì sao chọn đáp án này |