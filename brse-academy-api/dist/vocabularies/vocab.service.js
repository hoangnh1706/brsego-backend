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
exports.VocabService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const vocabulary_entity_1 = require("./entities/vocabulary.entity");
const user_vocab_progress_entity_1 = require("../flashcards/entities/user-vocab-progress.entity");
let VocabService = class VocabService {
    vocabRepository;
    userVocabProgressRepository;
    constructor(vocabRepository, userVocabProgressRepository) {
        this.vocabRepository = vocabRepository;
        this.userVocabProgressRepository = userVocabProgressRepository;
    }
    async findAll(search, lesson_id) {
        const query = this.vocabRepository.createQueryBuilder('vocab');
        if (search) {
            query.where('vocab.word ILIKE :search OR vocab.pronunciation ILIKE :search OR vocab.meaning_vi ILIKE :search', { search: `%${search}%` });
        }
        if (lesson_id) {
            query.andWhere('vocab.lesson_id = :lesson_id', { lesson_id });
        }
        return query.getMany();
    }
    async findOne(id) {
        return this.vocabRepository.findOne({ where: { id } });
    }
    async saveFromSpec(userId, data) {
        if (typeof data.word !== 'string' ||
            !data.word.trim() ||
            data.word.length > 255)
            throw new common_1.BadRequestException();
        let vocab = await this.vocabRepository.findOne({
            where: { word: data.word },
        });
        if (!vocab) {
            if (typeof data.meaning_vi !== 'string' || !data.meaning_vi.trim())
                throw new common_1.BadRequestException('Missing meaning');
            vocab = this.vocabRepository.create({
                word: data.word,
                meaning_vi: data.meaning_vi,
                example: data.example,
                is_it_term: true,
            });
            await this.vocabRepository.save(vocab);
        }
        let progress = await this.userVocabProgressRepository.findOne({
            where: { user_id: userId, vocabulary_id: vocab.id },
        });
        if (!progress) {
            progress = this.userVocabProgressRepository.create({
                user_id: userId,
                vocabulary_id: vocab.id,
                easiness_factor: 2.5,
                interval_days: 0,
                repetition_count: 0,
                next_review_date: new Date(),
            });
            await this.userVocabProgressRepository.save(progress);
        }
        return {
            message: 'Vocab saved and harnessed to flashcards!',
            vocab,
            progress,
        };
    }
};
exports.VocabService = VocabService;
exports.VocabService = VocabService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(vocabulary_entity_1.Vocabulary)),
    __param(1, (0, typeorm_1.InjectRepository)(user_vocab_progress_entity_1.UserVocabProgress)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], VocabService);
//# sourceMappingURL=vocab.service.js.map