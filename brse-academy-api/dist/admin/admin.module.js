"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const user_gamification_stat_entity_1 = require("../users/entities/user-gamification-stat.entity");
const user_vocab_progress_entity_1 = require("../flashcards/entities/user-vocab-progress.entity");
const vocabulary_entity_1 = require("../vocabularies/entities/vocabulary.entity");
const quiz_entity_1 = require("../quiz/entities/quiz.entity");
const spec_document_entity_1 = require("../specs/entities/spec-document.entity");
const admin_audit_log_entity_1 = require("./entities/admin-audit-log.entity");
const admin_controller_1 = require("./admin.controller");
const admin_service_1 = require("./admin.service");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                user_gamification_stat_entity_1.UserGamificationStat,
                user_vocab_progress_entity_1.UserVocabProgress,
                vocabulary_entity_1.Vocabulary,
                quiz_entity_1.Quiz,
                spec_document_entity_1.SpecDocument,
                admin_audit_log_entity_1.AdminAuditLog,
            ]),
        ],
        controllers: [admin_controller_1.AdminController],
        providers: [admin_service_1.AdminService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map