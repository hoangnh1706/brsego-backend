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
exports.ArenaController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const gamification_service_1 = require("./gamification.service");
const node_crypto_1 = require("node:crypto");
const questions_1 = require("./questions");
function mix(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = (0, node_crypto_1.randomInt)(i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}
let ArenaController = class ArenaController {
    stats;
    constructor(stats) {
        this.stats = stats;
    }
    games = new Map();
    join(req, body) {
        const id = req.user.userId, level = body.level, now = Date.now();
        if (!/^N[1-5]$/.test(level))
            throw new common_1.BadRequestException();
        for (const [key, g] of this.games)
            if (now - g.start > 100000)
                this.games.delete(key);
        const current = this.games.get(id);
        if (current && current.players.length === 2 && now - current.start < 50000)
            return this.state(req);
        this.games.delete(id);
        const waiting = !body.solo &&
            Array.from(this.games.values()).find((g) => g.level === level &&
                g.players.length === 1 &&
                now - g.last[0] < 4000 &&
                now - g.start < 10000);
        if (waiting) {
            waiting.players.push(id);
            waiting.start = now + 1800;
            waiting.last[1] = now;
            this.games.set(id, waiting);
        }
        else {
            const order = mix(questions_1.bank.map((_, i) => i).filter((i) => questions_1.bank[i][0] === level)).slice(0, 5);
            this.games.set(id, {
                players: body.solo ? [id, 'bot'] : [id],
                level,
                bot: !!body.solo,
                start: now + (body.solo ? 1000 : 0),
                order,
                points: [0, 0],
                last: [now, now],
                answered: [-1, -1],
            });
        }
        return this.state(req);
    }
    state(req) {
        const id = req.user.userId, g = this.games.get(id), now = Date.now();
        if (!g)
            return { status: 'missing' };
        const side = g.players.indexOf(id);
        g.last[side] = now;
        if (g.players.length === 1) {
            if (now - g.start < 10000)
                return { status: 'waiting' };
            g.players.push('bot');
            g.bot = true;
            g.start = now + 1000;
        }
        const elapsed = now - g.start, idx = Math.floor(elapsed / 10000);
        if (g.bot) {
            for (let i = g.answered[1] + 1; i < 5 && elapsed >= i * 10000 + 5300; i++) {
                g.answered[1] = i;
                if ((0, node_crypto_1.randomInt)(10) < 7)
                    g.points[1] += 14;
            }
        }
        const score = { me: g.points[side], rival: g.points[1 - side], bot: g.bot };
        if (idx < 0)
            return { ...score, status: 'ready' };
        if (idx >= 5)
            return { ...score, status: 'finished' };
        const row = questions_1.bank[g.order[idx]], choices = g.order
            .filter((_, i) => i !== (idx + 1) % 5)
            .map((k) => questions_1.bank[k][2])
            .sort();
        return {
            ...score,
            status: 'play',
            idx,
            question: row[1],
            choices,
            left: 10 - Math.floor((elapsed % 10000) / 1000),
            correct: g.answered[side] === idx ? row[2] : undefined,
        };
    }
    async answer(req, data) {
        const id = req.user.userId, g = this.games.get(id);
        if (!g || g.players.length < 2)
            throw new common_1.BadRequestException();
        const side = g.players.indexOf(id), elapsed = Date.now() - g.start, idx = Math.floor(elapsed / 10000);
        if (idx === data.idx && idx >= 0 && idx < 5 && g.answered[side] < idx) {
            g.answered[side] = idx;
            if (questions_1.bank[g.order[idx]][2] === data.value) {
                g.points[side] += 20 - Math.floor((elapsed % 10000) / 1000);
                await this.stats.addXp(id, 2);
            }
        }
        return this.state(req);
    }
    leave(req) {
        this.games.delete(req.user.userId);
        return { ok: true };
    }
};
exports.ArenaController = ArenaController;
__decorate([
    (0, common_1.Post)('join'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ArenaController.prototype, "join", null);
__decorate([
    (0, common_1.Get)('state'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ArenaController.prototype, "state", null);
__decorate([
    (0, common_1.Post)('answer'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ArenaController.prototype, "answer", null);
__decorate([
    (0, common_1.Post)('leave'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ArenaController.prototype, "leave", null);
exports.ArenaController = ArenaController = __decorate([
    (0, common_1.Controller)('arena'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [gamification_service_1.GamificationService])
], ArenaController);
//# sourceMappingURL=arena.controller.js.map