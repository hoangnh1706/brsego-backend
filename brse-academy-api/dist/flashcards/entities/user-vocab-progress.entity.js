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
exports.UserVocabProgress = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const vocabulary_entity_1 = require("../../vocabularies/entities/vocabulary.entity");
let UserVocabProgress = class UserVocabProgress {
    id;
    user_id;
    vocabulary_id;
    user;
    vocabulary;
    easiness_factor;
    interval_days;
    repetition_count;
    next_review_date;
    last_reviewed_at;
    last_quality;
    created_at;
};
exports.UserVocabProgress = UserVocabProgress;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], UserVocabProgress.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid'),
    __metadata("design:type", String)
], UserVocabProgress.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid'),
    __metadata("design:type", String)
], UserVocabProgress.prototype, "vocabulary_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.vocab_progress, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserVocabProgress.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vocabulary_entity_1.Vocabulary, vocab => vocab.vocab_progress, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'vocabulary_id' }),
    __metadata("design:type", vocabulary_entity_1.Vocabulary)
], UserVocabProgress.prototype, "vocabulary", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, default: 2.5 }),
    __metadata("design:type", Number)
], UserVocabProgress.prototype, "easiness_factor", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], UserVocabProgress.prototype, "interval_days", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], UserVocabProgress.prototype, "repetition_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', default: () => 'CURRENT_DATE' }),
    __metadata("design:type", Date)
], UserVocabProgress.prototype, "next_review_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], UserVocabProgress.prototype, "last_reviewed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', nullable: true }),
    __metadata("design:type", Number)
], UserVocabProgress.prototype, "last_quality", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserVocabProgress.prototype, "created_at", void 0);
exports.UserVocabProgress = UserVocabProgress = __decorate([
    (0, typeorm_1.Entity)('user_vocab_progress'),
    (0, typeorm_1.Index)(['user_id', 'next_review_date']),
    (0, typeorm_1.Index)(['user_id', 'vocabulary_id'], { unique: true })
], UserVocabProgress);
//# sourceMappingURL=user-vocab-progress.entity.js.map