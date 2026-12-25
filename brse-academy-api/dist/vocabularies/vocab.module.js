"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VocabModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const vocab_service_1 = require("./vocab.service");
const vocab_controller_1 = require("./vocab.controller");
const vocabulary_entity_1 = require("./entities/vocabulary.entity");
const user_vocab_progress_entity_1 = require("../flashcards/entities/user-vocab-progress.entity");
let VocabModule = class VocabModule {
};
exports.VocabModule = VocabModule;
exports.VocabModule = VocabModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([vocabulary_entity_1.Vocabulary, user_vocab_progress_entity_1.UserVocabProgress])],
        controllers: [vocab_controller_1.VocabController],
        providers: [vocab_service_1.VocabService],
        exports: [vocab_service_1.VocabService],
    })
], VocabModule);
//# sourceMappingURL=vocab.module.js.map