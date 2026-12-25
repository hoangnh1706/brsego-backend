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
exports.Vocabulary = void 0;
const typeorm_1 = require("typeorm");
const user_vocab_progress_entity_1 = require("../../flashcards/entities/user-vocab-progress.entity");
let Vocabulary = class Vocabulary {
    id;
    word;
    language;
    meaning_vi;
    meaning_en;
    meaning_ja;
    pronunciation;
    part_of_speech;
    example;
    example_translation;
    is_it_term;
    category;
    created_at;
    vocab_progress;
};
exports.Vocabulary = Vocabulary;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Vocabulary.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Vocabulary.prototype, "word", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 10, default: 'ja' }),
    __metadata("design:type", String)
], Vocabulary.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Vocabulary.prototype, "meaning_vi", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Vocabulary.prototype, "meaning_en", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Vocabulary.prototype, "meaning_ja", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], Vocabulary.prototype, "pronunciation", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], Vocabulary.prototype, "part_of_speech", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Vocabulary.prototype, "example", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Vocabulary.prototype, "example_translation", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Vocabulary.prototype, "is_it_term", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Vocabulary.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Vocabulary.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_vocab_progress_entity_1.UserVocabProgress, progress => progress.vocabulary),
    __metadata("design:type", Array)
], Vocabulary.prototype, "vocab_progress", void 0);
exports.Vocabulary = Vocabulary = __decorate([
    (0, typeorm_1.Entity)('vocabularies')
], Vocabulary);
//# sourceMappingURL=vocabulary.entity.js.map