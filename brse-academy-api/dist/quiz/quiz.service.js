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
exports.QuizService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const quiz_entity_1 = require("./entities/quiz.entity");
const user_vocab_progress_entity_1 = require("../flashcards/entities/user-vocab-progress.entity");
const vocabulary_entity_1 = require("../vocabularies/entities/vocabulary.entity");
let QuizService = class QuizService {
    quizRepository;
    progressRepository;
    vocabRepository;
    constructor(quizRepository, progressRepository, vocabRepository) {
        this.quizRepository = quizRepository;
        this.progressRepository = progressRepository;
        this.vocabRepository = vocabRepository;
    }
    async getRandomQuizzes(limit = 5) {
        const questions = await this.quizRepository
            .createQueryBuilder('quiz')
            .orderBy('RANDOM()')
            .limit(limit)
            .getMany();
        if (questions.length >= limit)
            return questions;
        const entries = await this.vocabRepository
            .createQueryBuilder('vocab')
            .where("vocab.pronunciation IS NOT NULL AND vocab.pronunciation <> ''")
            .orderBy('RANDOM()')
            .limit(80)
            .getMany();
        const readings = [...new Set(entries.map((v) => v.pronunciation))];
        if (readings.length >= 4)
            for (const v of entries) {
                if (questions.length >= limit)
                    break;
                const options = readings
                    .filter((r) => r !== v.pronunciation)
                    .sort(() => Math.random() - 0.5)
                    .slice(0, 3);
                options.splice(Math.floor(Math.random() * 4), 0, v.pronunciation);
                questions.push(this.quizRepository.create({
                    id: v.id,
                    question: '「' + v.word + '」の読み方は？',
                    options,
                    correct_answer: v.pronunciation,
                    category: 'reading',
                }));
            }
        return questions;
    }
    async getQuizzesByCategory(category, limit = 5) {
        return this.quizRepository
            .createQueryBuilder('quiz')
            .where('quiz.category = :category', { category })
            .orderBy('RANDOM()')
            .limit(limit)
            .getMany();
    }
    async getHarnessReviewQuizzes(userId, limit = 10) {
        const dueProgresses = await this.progressRepository.find({
            where: {
                user_id: userId,
                next_review_date: (0, typeorm_2.LessThanOrEqual)(new Date()),
            },
            relations: { vocabulary: true },
            take: limit,
            order: { next_review_date: 'ASC' },
        });
        if (dueProgresses.length === 0)
            return [];
        const allVocab = await this.vocabRepository
            .createQueryBuilder('vocab')
            .orderBy('RANDOM()')
            .limit(50)
            .getMany();
        return dueProgresses.map((p) => {
            const vocab = p.vocabulary;
            const distractors = [...new Set(allVocab.map((v) => v.meaning_vi))]
                .filter((m) => m && m !== vocab.meaning_vi)
                .sort(() => Math.random() - 0.5)
                .slice(0, 3);
            const options = [vocab.meaning_vi, ...distractors].sort(() => 0.5 - Math.random());
            return {
                id: `harness_${p.id}`,
                vocab_id: vocab.id,
                progress_id: p.id,
                question: `Nghĩa của từ "${vocab.word}" ${vocab.pronunciation ? '(' + vocab.pronunciation + ')' : ''} là gì?`,
                options: options,
                correct_answer: vocab.meaning_vi,
                type: 'multiple_choice',
            };
        });
    }
    async submitHarnessQuiz(userId, results) {
        const updates = [];
        for (const result of results) {
            const progress = await this.progressRepository.findOne({
                where: { id: result.progress_id, user_id: userId },
            });
            if (!progress)
                continue;
            let ef = Number(progress.easiness_factor);
            let interval = progress.interval_days;
            let rep = progress.repetition_count;
            if (result.isCorrect) {
                if (rep === 0)
                    interval = 1;
                else if (rep === 1)
                    interval = 6;
                else
                    interval = Math.round(interval * ef);
                rep += 1;
                ef = ef + 0.1;
            }
            else {
                rep = 0;
                interval = 1;
                ef = Math.max(1.3, ef - 0.2);
            }
            progress.repetition_count = rep;
            progress.interval_days = interval;
            progress.easiness_factor = ef;
            const nextReview = new Date();
            nextReview.setDate(nextReview.getDate() + interval);
            progress.next_review_date = nextReview;
            progress.last_reviewed_at = new Date();
            updates.push(this.progressRepository.save(progress));
        }
        await Promise.all(updates);
        return { success: true, updatedCount: updates.length };
    }
};
exports.QuizService = QuizService;
exports.QuizService = QuizService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(quiz_entity_1.Quiz)),
    __param(1, (0, typeorm_1.InjectRepository)(user_vocab_progress_entity_1.UserVocabProgress)),
    __param(2, (0, typeorm_1.InjectRepository)(vocabulary_entity_1.Vocabulary)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], QuizService);
//# sourceMappingURL=quiz.service.js.map