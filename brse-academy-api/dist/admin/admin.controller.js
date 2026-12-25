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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const admin_guard_1 = require("./admin.guard");
const admin_service_1 = require("./admin.service");
const admin_dto_1 = require("./dto/admin.dto");
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    getOverview(includeInternal) {
        return this.adminService.getOverview(includeInternal);
    }
    async exportUsers(query, res) {
        const csv = await this.adminService.exportUsersCsv(query);
        res.send(csv);
    }
    getUsers(query) {
        return this.adminService.getUsersPaginated(query);
    }
    getUserDetail(id) {
        return this.adminService.getUserDetail(id);
    }
    updateUser(req, id, body) {
        return this.adminService.updateUser(req.user.userId, req.user.email, id, body);
    }
    adjustUserStats(req, id, body) {
        return this.adminService.adjustUserStats(req.user.userId, req.user.email, id, body);
    }
    resetUserPassword(req, id, body) {
        return this.adminService.resetUserPassword(req.user.userId, req.user.email, id, body);
    }
    deleteUser(req, id) {
        return this.adminService.deleteUser(req.user.userId, req.user.email, id);
    }
    sendReminder(req, body) {
        return this.adminService.sendBulkReminder(req.user.userId, req.user.email, body);
    }
    getAuditLogs(page, limit, search) {
        return this.adminService.getAuditLogs(page, limit, search);
    }
    listVocabularies(search) {
        return this.adminService.listVocabularies(search);
    }
    createVocabulary(req, body) {
        return this.adminService.createVocabulary(req.user.userId, req.user.email, body);
    }
    updateVocabulary(req, id, body) {
        return this.adminService.updateVocabulary(req.user.userId, req.user.email, id, body);
    }
    deleteVocabulary(req, id) {
        return this.adminService.deleteVocabulary(req.user.userId, req.user.email, id);
    }
    listQuizzes(search) {
        return this.adminService.listQuizzes(search);
    }
    createQuiz(req, body) {
        return this.adminService.createQuiz(req.user.userId, req.user.email, body);
    }
    updateQuiz(req, id, body) {
        return this.adminService.updateQuiz(req.user.userId, req.user.email, id, body);
    }
    deleteQuiz(req, id) {
        return this.adminService.deleteQuiz(req.user.userId, req.user.email, id);
    }
    listSpecs(search) {
        return this.adminService.listSpecs(search);
    }
    createSpec(req, body) {
        return this.adminService.createSpec(req.user.userId, req.user.email, body);
    }
    updateSpec(req, id, body) {
        return this.adminService.updateSpec(req.user.userId, req.user.email, id, body);
    }
    deleteSpec(req, id) {
        return this.adminService.deleteSpec(req.user.userId, req.user.email, id);
    }
    getSystemStatus() {
        return this.adminService.getSystemStatus();
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('overview'),
    __param(0, (0, common_1.Query)('includeInternal')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('users/export'),
    (0, common_1.Header)('Content-Type', 'text/csv; charset=utf-8'),
    (0, common_1.Header)('Content-Disposition', 'attachment; filename="brsego-users.csv"'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "exportUsers", null);
__decorate([
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUserDetail", null);
__decorate([
    (0, common_1.Patch)('users/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateAdminUserDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Patch)('users/:id/stats'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.AdjustUserStatsDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "adjustUserStats", null);
__decorate([
    (0, common_1.Post)('users/:id/reset-password'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.ResetUserPasswordDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "resetUserPassword", null);
__decorate([
    (0, common_1.Delete)('users/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Post)('reminders'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.SendReminderDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "sendReminder", null);
__decorate([
    (0, common_1.Get)('audit-logs'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAuditLogs", null);
__decorate([
    (0, common_1.Get)('vocabularies'),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listVocabularies", null);
__decorate([
    (0, common_1.Post)('vocabularies'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.UpsertVocabularyDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createVocabulary", null);
__decorate([
    (0, common_1.Patch)('vocabularies/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateVocabularyDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateVocabulary", null);
__decorate([
    (0, common_1.Delete)('vocabularies/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteVocabulary", null);
__decorate([
    (0, common_1.Get)('quizzes'),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listQuizzes", null);
__decorate([
    (0, common_1.Post)('quizzes'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.UpsertQuizDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createQuiz", null);
__decorate([
    (0, common_1.Patch)('quizzes/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateQuizDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateQuiz", null);
__decorate([
    (0, common_1.Delete)('quizzes/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteQuiz", null);
__decorate([
    (0, common_1.Get)('specs'),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listSpecs", null);
__decorate([
    (0, common_1.Post)('specs'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.UpsertSpecDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createSpec", null);
__decorate([
    (0, common_1.Patch)('specs/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateSpecDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateSpec", null);
__decorate([
    (0, common_1.Delete)('specs/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteSpec", null);
__decorate([
    (0, common_1.Get)('system'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getSystemStatus", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, admin_guard_1.AdminGuard),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map