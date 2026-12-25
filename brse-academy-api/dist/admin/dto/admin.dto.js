"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateSpecDto = exports.UpsertSpecDto = exports.UpdateQuizDto = exports.UpsertQuizDto = exports.UpdateVocabularyDto = exports.UpsertVocabularyDto = exports.SendReminderDto = exports.ResetUserPasswordDto = exports.AdjustUserStatsDto = exports.UpdateAdminUserDto = void 0;
const class_validator_1 = require("class-validator");
const user_entity_1 = require("../../users/entities/user.entity");
class UpdateAdminUserDto {
    role;
    status;
    target_goal;
    is_internal;
}
exports.UpdateAdminUserDto = UpdateAdminUserDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_entity_1.UserRole, { message: 'Vai trò không hợp lệ' }),
    __metadata("design:type", String)
], UpdateAdminUserDto.prototype, "role", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['active', 'suspended', 'inactive'], {
        message: 'Trạng thái không hợp lệ',
    }),
    __metadata("design:type", String)
], UpdateAdminUserDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['N5', 'N4', 'N3', 'N2', 'N1', 'BrSE'], {
        message: 'Mục tiêu học không hợp lệ',
    }),
    __metadata("design:type", String)
], UpdateAdminUserDto.prototype, "target_goal", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateAdminUserDto.prototype, "is_internal", void 0);
class AdjustUserStatsDto {
    total_xp;
    streak_count;
    longest_streak;
    kaiwa_minutes;
    quiz_attempts;
    quiz_avg_score;
}
exports.AdjustUserStatsDto = AdjustUserStatsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdjustUserStatsDto.prototype, "total_xp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdjustUserStatsDto.prototype, "streak_count", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdjustUserStatsDto.prototype, "longest_streak", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdjustUserStatsDto.prototype, "kaiwa_minutes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdjustUserStatsDto.prototype, "quiz_attempts", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], AdjustUserStatsDto.prototype, "quiz_avg_score", void 0);
class ResetUserPasswordDto {
    new_password;
}
exports.ResetUserPasswordDto = ResetUserPasswordDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6, { message: 'Mật khẩu mới tối thiểu 6 ký tự' }),
    __metadata("design:type", String)
], ResetUserPasswordDto.prototype, "new_password", void 0);
class SendReminderDto {
    user_ids;
    title;
    message;
}
exports.SendReminderDto = SendReminderDto;
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1, { message: 'Cần chọn ít nhất 1 học viên' }),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], SendReminderDto.prototype, "user_ids", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Tiêu đề thông báo không được để trống' }),
    __metadata("design:type", String)
], SendReminderDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Nội dung thông báo không được để trống' }),
    __metadata("design:type", String)
], SendReminderDto.prototype, "message", void 0);
class UpsertVocabularyDto {
    word;
    meaning_vi;
    language;
    meaning_en;
    meaning_ja;
    pronunciation;
    part_of_speech;
    example;
    example_translation;
    is_it_term;
    category;
}
exports.UpsertVocabularyDto = UpsertVocabularyDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Từ vựng không được để trống' }),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "word", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Nghĩa tiếng Việt không được để trống' }),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "meaning_vi", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "language", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "meaning_en", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "meaning_ja", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "pronunciation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "part_of_speech", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "example", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "example_translation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpsertVocabularyDto.prototype, "is_it_term", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertVocabularyDto.prototype, "category", void 0);
class UpdateVocabularyDto {
    word;
    meaning_vi;
    language;
    meaning_en;
    meaning_ja;
    pronunciation;
    part_of_speech;
    example;
    example_translation;
    is_it_term;
    category;
}
exports.UpdateVocabularyDto = UpdateVocabularyDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "word", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "meaning_vi", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "language", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "meaning_en", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "meaning_ja", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "pronunciation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "part_of_speech", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "example", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "example_translation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateVocabularyDto.prototype, "is_it_term", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVocabularyDto.prototype, "category", void 0);
class UpsertQuizDto {
    question;
    options;
    correct_answer;
    explanation;
    category;
    lesson_id;
}
exports.UpsertQuizDto = UpsertQuizDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Câu hỏi không được để trống' }),
    __metadata("design:type", String)
], UpsertQuizDto.prototype, "question", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(2, { message: 'Cần ít nhất 2 lựa chọn' }),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpsertQuizDto.prototype, "options", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Đáp án đúng không được để trống' }),
    __metadata("design:type", String)
], UpsertQuizDto.prototype, "correct_answer", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertQuizDto.prototype, "explanation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertQuizDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertQuizDto.prototype, "lesson_id", void 0);
class UpdateQuizDto {
    question;
    options;
    correct_answer;
    explanation;
    category;
    lesson_id;
}
exports.UpdateQuizDto = UpdateQuizDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateQuizDto.prototype, "question", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(2, { message: 'Cần ít nhất 2 lựa chọn' }),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateQuizDto.prototype, "options", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateQuizDto.prototype, "correct_answer", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateQuizDto.prototype, "explanation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateQuizDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateQuizDto.prototype, "lesson_id", void 0);
class UpsertSpecDto {
    title;
    content_jp;
    content_vi;
    project_type;
    difficulty;
}
exports.UpsertSpecDto = UpsertSpecDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Tiêu đề không được để trống' }),
    __metadata("design:type", String)
], UpsertSpecDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Nội dung tiếng Nhật không được để trống' }),
    __metadata("design:type", String)
], UpsertSpecDto.prototype, "content_jp", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Nội dung tiếng Việt không được để trống' }),
    __metadata("design:type", String)
], UpsertSpecDto.prototype, "content_vi", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertSpecDto.prototype, "project_type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpsertSpecDto.prototype, "difficulty", void 0);
class UpdateSpecDto {
    title;
    content_jp;
    content_vi;
    project_type;
    difficulty;
}
exports.UpdateSpecDto = UpdateSpecDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecDto.prototype, "content_jp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecDto.prototype, "content_vi", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecDto.prototype, "project_type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecDto.prototype, "difficulty", void 0);
//# sourceMappingURL=admin.dto.js.map