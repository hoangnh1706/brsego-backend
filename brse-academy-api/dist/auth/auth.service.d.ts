import { OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User, UserRole } from '../users/entities/user.entity';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';
export declare class AuthService implements OnModuleInit {
    private readonly jwtService;
    private readonly userRepository;
    private readonly statRepository;
    constructor(jwtService: JwtService, userRepository: Repository<User>, statRepository: Repository<UserGamificationStat>);
    onModuleInit(): Promise<void>;
    private isAdminEmail;
    register(registerDto: RegisterDto): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            role: UserRole;
            xp: number;
            streak: number;
        };
        token: string;
    }>;
    login(loginDto: LoginDto): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            role: UserRole;
            xp: number;
            streak: number;
        };
        token: string;
    }>;
    googleLogin(credential: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            role: UserRole;
            xp: number;
            streak: number;
        };
        token: string;
    }>;
}
