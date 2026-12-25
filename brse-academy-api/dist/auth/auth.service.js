"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const google_auth_library_1 = require("google-auth-library");
const user_entity_1 = require("../users/entities/user.entity");
const user_gamification_stat_entity_1 = require("../users/entities/user-gamification-stat.entity");
let AuthService = class AuthService {
    jwtService;
    userRepository;
    statRepository;
    constructor(jwtService, userRepository, statRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.statRepository = statRepository;
    }
    async onModuleInit() {
        const seedUser = process.env.ADMIN_SEED_USER?.trim();
        const seedPass = process.env.ADMIN_SEED_PASS?.trim();
        if (!seedUser || !seedPass)
            return;
        try {
            const existing = await this.userRepository.findOne({
                where: { email: seedUser },
            });
            if (!existing) {
                const password_hash = await bcrypt.hash(seedPass, 10);
                const admin = this.userRepository.create({
                    email: seedUser,
                    display_name: 'Admin',
                    password_hash,
                    role: user_entity_1.UserRole.ADMIN,
                    auth_provider: 'local',
                });
                await this.userRepository.save(admin);
                const stat = this.statRepository.create({
                    user_id: admin.id,
                    total_xp: 0,
                    streak_count: 0,
                    longest_streak: 0,
                });
                await this.statRepository.save(stat);
            }
            else {
                const passOk = existing.password_hash
                    ? await bcrypt.compare(seedPass, existing.password_hash)
                    : false;
                if (!passOk ||
                    existing.role !== user_entity_1.UserRole.ADMIN ||
                    existing.status !== 'active') {
                    if (!passOk) {
                        existing.password_hash = await bcrypt.hash(seedPass, 10);
                    }
                    existing.role = user_entity_1.UserRole.ADMIN;
                    existing.status = 'active';
                    await this.userRepository.save(existing);
                }
            }
        }
        catch {
        }
        try {
            await this.userRepository
                .createQueryBuilder()
                .update(user_entity_1.User)
                .set({ is_internal: true })
                .where("(LOWER(email) LIKE '%@example.com' OR LOWER(email) LIKE '%@test.local') AND is_internal = false")
                .execute();
        }
        catch {
        }
    }
    isAdminEmail(email) {
        const list = (process.env.ADMIN_EMAILS || '')
            .split(',')
            .map((e) => e.trim().toLowerCase())
            .filter(Boolean);
        return list.includes(email.toLowerCase());
    }
    async register(registerDto) {
        const { email, name, password } = registerDto;
        const existingUser = await this.userRepository.findOne({
            where: { email },
        });
        if (existingUser) {
            throw new common_1.BadRequestException('Email đã được sử dụng');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = this.userRepository.create({
            email,
            display_name: name,
            password_hash: hashedPassword,
            role: this.isAdminEmail(email) ? user_entity_1.UserRole.ADMIN : user_entity_1.UserRole.STUDENT,
        });
        await this.userRepository.save(user);
        const stat = this.statRepository.create({
            user_id: user.id,
            total_xp: 0,
            streak_count: 0,
            longest_streak: 0,
        });
        await this.statRepository.save(stat);
        const payload = { sub: user.id, email: user.email, role: user.role };
        const token = this.jwtService.sign(payload);
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.display_name,
                role: user.role,
                xp: stat.total_xp,
                streak: stat.streak_count,
            },
            token,
        };
    }
    async login(loginDto) {
        const { email, password } = loginDto;
        const user = await this.userRepository.findOne({
            where: { email },
            relations: { gamification_stat: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Email hoặc mật khẩu không đúng');
        }
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Email hoặc mật khẩu không đúng');
        }
        if (user.status === 'suspended') {
            throw new common_1.UnauthorizedException('Tài khoản đã bị tạm khóa');
        }
        if (user.status === 'inactive') {
            throw new common_1.UnauthorizedException('Tài khoản chưa được kích hoạt');
        }
        if (this.isAdminEmail(email) && user.role !== user_entity_1.UserRole.ADMIN) {
            user.role = user_entity_1.UserRole.ADMIN;
        }
        user.last_login_at = new Date();
        await this.userRepository.save(user);
        const payload = { sub: user.id, email: user.email, role: user.role };
        const token = this.jwtService.sign(payload);
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.display_name,
                role: user.role,
                xp: user.gamification_stat ? user.gamification_stat.total_xp : 0,
                streak: user.gamification_stat
                    ? user.gamification_stat.streak_count
                    : 0,
            },
            token,
        };
    }
    async googleLogin(credential) {
        if (!credential) {
            throw new common_1.BadRequestException('Thiếu mã xác thực Google');
        }
        const clientId = process.env.GOOGLE_CLIENT_ID;
        if (!clientId) {
            throw new common_1.BadRequestException('Máy chủ chưa cấu hình GOOGLE_CLIENT_ID');
        }
        const client = new google_auth_library_1.OAuth2Client(clientId);
        let payloadData;
        try {
            const ticket = await client.verifyIdToken({
                idToken: credential,
                audience: clientId,
            });
            payloadData = ticket.getPayload() || {};
        }
        catch {
            throw new common_1.UnauthorizedException('Token Google không hợp lệ hoặc đã hết hạn');
        }
        if (!payloadData.email || !payloadData.email_verified) {
            throw new common_1.UnauthorizedException('Email Google chưa được xác thực');
        }
        const email = payloadData.email.toLowerCase();
        let user = await this.userRepository.findOne({
            where: { email },
            relations: { gamification_stat: true },
        });
        if (!user) {
            user = this.userRepository.create({
                email,
                display_name: payloadData.name || email.split('@')[0],
                role: this.isAdminEmail(email) ? user_entity_1.UserRole.ADMIN : user_entity_1.UserRole.STUDENT,
                auth_provider: 'google',
                last_login_at: new Date(),
            });
            await this.userRepository.save(user);
            const stat = this.statRepository.create({
                user_id: user.id,
                total_xp: 0,
                streak_count: 0,
                longest_streak: 0,
            });
            await this.statRepository.save(stat);
            user.gamification_stat = stat;
        }
        else {
            if (user.status === 'suspended') {
                throw new common_1.UnauthorizedException('Tài khoản đã bị tạm khóa');
            }
            if (user.status === 'inactive') {
                throw new common_1.UnauthorizedException('Tài khoản chưa được kích hoạt');
            }
            if (this.isAdminEmail(email) && user.role !== user_entity_1.UserRole.ADMIN) {
                user.role = user_entity_1.UserRole.ADMIN;
            }
            user.last_login_at = new Date();
            await this.userRepository.save(user);
        }
        const jwtPayload = { sub: user.id, email: user.email, role: user.role };
        const token = this.jwtService.sign(jwtPayload);
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.display_name,
                role: user.role,
                xp: user.gamification_stat ? user.gamification_stat.total_xp : 0,
                streak: user.gamification_stat
                    ? user.gamification_stat.streak_count
                    : 0,
            },
            token,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(user_gamification_stat_entity_1.UserGamificationStat)),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AuthService);
//# sourceMappingURL=auth.service.js.map