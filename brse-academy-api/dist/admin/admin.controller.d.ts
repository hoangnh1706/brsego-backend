import type { Response } from 'express';
import { AdminService } from './admin.service';
import type { UserFilterQuery } from './admin.service';
import { AdjustUserStatsDto, ResetUserPasswordDto, SendReminderDto, UpdateAdminUserDto, UpdateQuizDto, UpdateSpecDto, UpdateVocabularyDto, UpsertQuizDto, UpsertSpecDto, UpsertVocabularyDto } from './dto/admin.dto';
interface AuthenticatedRequest {
    user: {
        userId: string;
        email: string;
        role: string;
    };
}
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getOverview(includeInternal?: string): Promise<{
        summary: {
            totalVocabularies: number;
            totalQuizzes: number;
            totalSpecs: number;
            totalVocabReviews: number;
            totalUsers: number;
            activeToday: number;
            totalXp: number;
            adminCount: number;
            suspendedCount: number;
            inactiveCount: number;
            internalCount: number;
        };
        retention: {
            d1: {
                eligible: number;
                retained: number;
                rate: number;
            };
            d7: {
                eligible: number;
                retained: number;
                rate: number;
            };
            d30: {
                eligible: number;
                retained: number;
                rate: number;
            };
        };
        topLearners: import("./admin.service").FormattedAdminUser[];
        atRiskLearners: import("./admin.service").FormattedAdminUser[];
        recentUsers: import("./admin.service").FormattedAdminUser[];
    }>;
    exportUsers(query: UserFilterQuery, res: Response): Promise<void>;
    getUsers(query: UserFilterQuery): Promise<{
        summary: {
            totalUsers: number;
            activeToday: number;
            totalXp: number;
            adminCount: number;
            suspendedCount: number;
            inactiveCount: number;
            internalCount: number;
        };
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
        users: import("./admin.service").FormattedAdminUser[];
    }>;
    getUserDetail(id: string): Promise<{
        user: import("./admin.service").FormattedAdminUser;
        skillProgress: {
            vocabLearned: number;
            vocabMastered: number;
            vocabDueToday: number;
            totalVocabPool: number;
            itVocabLearned: number;
            totalItVocabPool: number;
            quizAttempts: number;
            quizAvgScore: number;
            kaiwaMinutes: number;
            jlptPercent: number;
            brsePercent: number;
        };
        recentActivities: {
            id: string;
            type: "vocab_review" | "login";
            timestamp: string;
            title: string;
            meta: string;
        }[];
        recentProgress: {
            id: string;
            vocabulary_id: string;
            word: string;
            pronunciation: string;
            meaning_vi: string;
            category: string;
            repetition_count: number;
            interval_days: number;
            next_review_date: string | null;
            last_reviewed_at: Date;
        }[];
    }>;
    updateUser(req: AuthenticatedRequest, id: string, body: UpdateAdminUserDto): Promise<{
        id: string;
        email: string;
        display_name: string;
        role: import("../users/entities/user.entity").UserRole;
        status: string;
        target_goal: string;
        is_internal: boolean;
    }>;
    adjustUserStats(req: AuthenticatedRequest, id: string, body: AdjustUserStatsDto): Promise<{
        user_id: string;
        total_xp: number;
        streak_count: number;
        longest_streak: number;
        kaiwa_minutes: number;
        quiz_attempts: number;
        quiz_avg_score: number;
    }>;
    resetUserPassword(req: AuthenticatedRequest, id: string, body: ResetUserPasswordDto): Promise<{
        email: string;
        temporaryPassword: string;
    }>;
    deleteUser(req: AuthenticatedRequest, id: string): Promise<{
        deleted: boolean;
        id: string;
        email: string;
    }>;
    sendReminder(req: AuthenticatedRequest, body: SendReminderDto): Promise<{
        sentCount: number;
        title: string;
        message: string;
        recipients: import("../users/entities/user.entity").User[];
    }>;
    getAuditLogs(page?: string, limit?: string, search?: string): Promise<{
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
        items: import("./entities/admin-audit-log.entity").AdminAuditLog[];
    }>;
    listVocabularies(search?: string): Promise<import("../vocabularies/entities/vocabulary.entity").Vocabulary[]>;
    createVocabulary(req: AuthenticatedRequest, body: UpsertVocabularyDto): Promise<import("../vocabularies/entities/vocabulary.entity").Vocabulary>;
    updateVocabulary(req: AuthenticatedRequest, id: string, body: UpdateVocabularyDto): Promise<import("../vocabularies/entities/vocabulary.entity").Vocabulary>;
    deleteVocabulary(req: AuthenticatedRequest, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    listQuizzes(search?: string): Promise<import("../quiz/entities/quiz.entity").Quiz[]>;
    createQuiz(req: AuthenticatedRequest, body: UpsertQuizDto): Promise<import("../quiz/entities/quiz.entity").Quiz>;
    updateQuiz(req: AuthenticatedRequest, id: string, body: UpdateQuizDto): Promise<import("../quiz/entities/quiz.entity").Quiz>;
    deleteQuiz(req: AuthenticatedRequest, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    listSpecs(search?: string): Promise<import("../specs/entities/spec-document.entity").SpecDocument[]>;
    createSpec(req: AuthenticatedRequest, body: UpsertSpecDto): Promise<import("../specs/entities/spec-document.entity").SpecDocument>;
    updateSpec(req: AuthenticatedRequest, id: string, body: UpdateSpecDto): Promise<import("../specs/entities/spec-document.entity").SpecDocument>;
    deleteSpec(req: AuthenticatedRequest, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    getSystemStatus(): Promise<{
        dbStatus: "connected" | "error";
        dbLatencyMs: number;
        runtime: {
            nodeVersion: string;
            platform: string;
            uptimeSeconds: number;
        };
        config: {
            adminEmails: string[];
            googleAuthConfigured: boolean;
            geminiConfigured: boolean;
            corsOrigin: string;
        };
        tableCounts: {
            users: number;
            vocabularies: number;
            quizzes: number;
            specs: number;
            vocabProgress: number;
            auditLogs: number;
        };
        auditLogs: never[] | import("./entities/admin-audit-log.entity").AdminAuditLog[];
    }>;
}
export {};
