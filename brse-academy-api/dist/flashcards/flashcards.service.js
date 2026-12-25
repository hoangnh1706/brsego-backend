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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlashcardsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_vocab_progress_entity_1 = require("./entities/user-vocab-progress.entity");
let FlashcardsService = class FlashcardsService {
    progressRepo;
    constructor(progressRepo) {
        this.progressRepo = progressRepo;
    }
    async getTodayFlashcards(userId) {
        const today = new Date();
        return this.progressRepo.find({
            where: {
                user_id: userId,
                next_review_date: (0, typeorm_2.LessThanOrEqual)(today),
            },
            relations: { vocabulary: true },
            order: {
                next_review_date: 'ASC',
            },
        });
    }
    async reviewFlashcard(userId, dto) {
        const { vocabId, quality } = dto;
        let progress = await this.progressRepo.findOne({
            where: { user_id: userId, vocabulary_id: vocabId },
        });
        if (!progress) {
            progress = this.progressRepo.create({
                user_id: userId,
                vocabulary_id: vocabId,
                repetition_count: 0,
                interval_days: 0,
                easiness_factor: 2.5,
                next_review_date: new Date(),
            });
        }
        let { repetition_count, interval_days, easiness_factor } = progress;
        if (quality >= 3) {
            if (repetition_count === 0) {
                interval_days = 1;
            }
            else if (repetition_count === 1) {
                interval_days = 6;
            }
            else {
                interval_days = Math.round(interval_days * easiness_factor);
            }
            repetition_count += 1;
        }
        else {
            repetition_count = 0;
            interval_days = 1;
        }
        easiness_factor =
            Number(easiness_factor) +
                (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        if (easiness_factor < 1.3)
            easiness_factor = 1.3;
        progress.repetition_count = repetition_count;
        progress.interval_days = interval_days;
        progress.easiness_factor = easiness_factor;
        progress.last_quality = quality;
        progress.last_reviewed_at = new Date();
        const nextReviewDate = new Date();
        nextReviewDate.setDate(nextReviewDate.getDate() + interval_days);
        progress.next_review_date = nextReviewDate;
        return this.progressRepo.save(progress);
    }
};
exports.FlashcardsService = FlashcardsService;
exports.FlashcardsService = FlashcardsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_vocab_progress_entity_1.UserVocabProgress)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], FlashcardsService);
//# sourceMappingURL=flashcards.service.js.map