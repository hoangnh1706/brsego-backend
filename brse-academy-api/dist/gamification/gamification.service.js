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
exports.GamificationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_gamification_stat_entity_1 = require("../users/entities/user-gamification-stat.entity");
let GamificationService = class GamificationService {
    statRepository;
    constructor(statRepository) {
        this.statRepository = statRepository;
    }
    async getStats(userId) {
        let stat = await this.statRepository.findOne({
            where: { user_id: userId },
        });
        if (!stat) {
            stat = this.statRepository.create({
                user_id: userId,
                total_xp: 0,
                streak_count: 0,
                longest_streak: 0,
            });
            await this.statRepository.save(stat);
        }
        return stat;
    }
    async ranking(userId) {
        const rows = await this.statRepository.find({
            relations: { user: true },
            select: {
                user_id: true,
                total_xp: true,
                streak_count: true,
                user: { display_name: true },
            },
            order: { total_xp: 'DESC', streak_count: 'DESC' },
            take: 20,
        });
        return rows.map((r) => ({
            me: r.user_id === userId,
            name: r.user?.display_name || 'Học viên',
            xp: r.total_xp,
            streak: r.streak_count,
        }));
    }
    async addXp(userId, xpToAdd) {
        const stat = await this.getStats(userId);
        const xp = Number.isInteger(xpToAdd)
            ? Math.max(0, Math.min(100, xpToAdd))
            : 0;
        if (!xp)
            return stat;
        const day = new Date().toLocaleDateString('sv-SE', {
            timeZone: 'Asia/Ho_Chi_Minh',
        });
        const streak = 'CASE WHEN last_active_date = :day THEN streak_count WHEN last_active_date = CAST(:day AS date)-1 THEN streak_count + 1 ELSE 1 END';
        await this.statRepository
            .createQueryBuilder()
            .update()
            .set({
            total_xp: () => 'total_xp + :xp',
            streak_count: () => streak,
            longest_streak: () => 'GREATEST(longest_streak,' + streak + ')',
            last_active_date: () => ':day',
        })
            .where('user_id = :userId', { userId })
            .setParameters({ day, xp })
            .execute();
        return this.getStats(userId);
    }
};
exports.GamificationService = GamificationService;
exports.GamificationService = GamificationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_gamification_stat_entity_1.UserGamificationStat)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], GamificationService);
//# sourceMappingURL=gamification.service.js.map