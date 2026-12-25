"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const vocab_module_1 = require("./vocabularies/vocab.module");
const flashcards_module_1 = require("./flashcards/flashcards.module");
const quiz_module_1 = require("./quiz/quiz.module");
const gamification_module_1 = require("./gamification/gamification.module");
const user_entity_1 = require("./users/entities/user.entity");
const user_gamification_stat_entity_1 = require("./users/entities/user-gamification-stat.entity");
const vocabulary_entity_1 = require("./vocabularies/entities/vocabulary.entity");
const user_vocab_progress_entity_1 = require("./flashcards/entities/user-vocab-progress.entity");
const quiz_entity_1 = require("./quiz/entities/quiz.entity");
const specs_module_1 = require("./specs/specs.module");
const spec_document_entity_1 = require("./specs/entities/spec-document.entity");
const ai_module_1 = require("./ai/ai.module");
const admin_module_1 = require("./admin/admin.module");
const admin_audit_log_entity_1 = require("./admin/entities/admin-audit-log.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            auth_module_1.AuthModule,
            vocab_module_1.VocabModule,
            flashcards_module_1.FlashcardsModule,
            quiz_module_1.QuizModule,
            gamification_module_1.GamificationModule,
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                url: process.env.DATABASE_URL,
                entities: [
                    user_entity_1.User,
                    user_gamification_stat_entity_1.UserGamificationStat,
                    vocabulary_entity_1.Vocabulary,
                    user_vocab_progress_entity_1.UserVocabProgress,
                    quiz_entity_1.Quiz,
                    spec_document_entity_1.SpecDocument,
                    admin_audit_log_entity_1.AdminAuditLog,
                ],
                synchronize: true,
                ssl: true,
                extra: {
                    ssl: {
                        rejectUnauthorized: false,
                    },
                },
            }),
            specs_module_1.SpecsModule,
            ai_module_1.AiModule,
            admin_module_1.AdminModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map