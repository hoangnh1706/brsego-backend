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
exports.QuizController = void 0;
const common_1 = require("@nestjs/common");
const quiz_service_1 = require("./quiz.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let QuizController = class QuizController {
    quizService;
    constructor(quizService) {
        this.quizService = quizService;
    }
    getRandomQuizzes(limit) {
        const fetchLimit = limit ? Math.min(Number(limit), 20) : 5;
        return this.quizService.getRandomQuizzes(fetchLimit);
    }
    getQuizzesByCategory(type, limit) {
        const fetchLimit = limit ? Math.min(Number(limit), 20) : 5;
        return this.quizService.getQuizzesByCategory(type, fetchLimit);
    }
    getHarnessReviewQuizzes(req, limit) {
        const fetchLimit = limit ? Math.min(Number(limit), 50) : 10;
        return this.quizService.getHarnessReviewQuizzes(req.user.userId, fetchLimit);
    }
    submitHarnessQuiz(req, body) {
        return this.quizService.submitHarnessQuiz(req.user.userId, body.results);
    }
};
exports.QuizController = QuizController;
__decorate([
    (0, common_1.Get)('random'),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], QuizController.prototype, "getRandomQuizzes", null);
__decorate([
    (0, common_1.Get)('category'),
    __param(0, (0, common_1.Query)('type')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], QuizController.prototype, "getQuizzesByCategory", null);
__decorate([
    (0, common_1.Get)('harness-review'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], QuizController.prototype, "getHarnessReviewQuizzes", null);
__decorate([
    (0, common_1.Post)('harness-submit'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], QuizController.prototype, "submitHarnessQuiz", null);
exports.QuizController = QuizController = __decorate([
    (0, common_1.Controller)('quizzes'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [quiz_service_1.QuizService])
], QuizController);
//# sourceMappingURL=quiz.controller.js.map