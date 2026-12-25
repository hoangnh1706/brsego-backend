import { DataSource, Repository } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';
import { Vocabulary } from '../vocabularies/entities/vocabulary.entity';
import { Quiz } from '../quiz/entities/quiz.entity';
import { SpecDocument } from '../specs/entities/spec-document.entity';
import { AdminAuditLog } from './entities/admin-audit-log.entity';
import { AdjustUserStatsDto, ResetUserPasswordDto, SendReminderDto, UpdateAdminUserDto, UpdateQuizDto, UpdateSpecDto, UpdateVocabularyDto, UpsertQuizDto, UpsertSpecDto, UpsertVocabularyDto } from './dto/admin.dto';
export interface UserFilterQuery {
    search?: string;
    status?: string;
    role?: string;
    goal?: string;
    engagement?: string;
    includeInternal?: string;
    page?: string;
    limit?: string;
}
export interface FormattedAdminUser {
    id: string;
    email: string;
    display_name: string;
    role: UserRole;
    status: string;
    target_goal: string;
    is_internal: boolean;
    auth_provider: string;
    created_at: Date;
    last_login_at: Date | null;
    total_xp: number;
    streak_count: number;
    longest_streak: number;
    last_active_date: string | null;
    vocab_count: number;
    kaiwa_minutes: number;
    quiz_attempts: number;
    quiz_avg_score: number;
    days_since_active: number | null;
}
export declare class AdminService {
    private readonly userRepository;
    private readonly statRepository;
    private readonly vocabProgressRepository;
    private readonly vocabularyRepository;
    private readonly quizRepository;
    private readonly specRepository;
    private readonly auditLogRepository;
    private readonly dataSource;
    constructor(userRepository: Repository<User>, statRepository: Repository<UserGamificationStat>, vocabProgressRepository: Repository<UserVocabProgress>, vocabularyRepository: Repository<Vocabulary>, quizRepository: Repository<Quiz>, specRepository: Repository<SpecDocument>, auditLogRepository: Repository<AdminAuditLog>, dataSource: DataSource);
    private logAction;
    private getTodayVietnam;
    private getAllFormattedUsers;
    private filterFormattedUsers;
    private computeSummary;
    private computeRetention;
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
        topLearners: FormattedAdminUser[];
        atRiskLearners: FormattedAdminUser[];
        recentUsers: FormattedAdminUser[];
    }>;
    getUsersPaginated(query: UserFilterQuery): Promise<{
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
        users: FormattedAdminUser[];
    }>;
    exportUsersCsv(query: UserFilterQuery): Promise<string>;
    getUserDetail(id: string): Promise<{
        user: FormattedAdminUser;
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
    updateUser(adminId: string, adminEmail: string, targetId: string, dto: UpdateAdminUserDto): Promise<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        status: string;
        target_goal: string;
        is_internal: boolean;
    }>;
    adjustUserStats(adminId: string, adminEmail: string, targetId: string, dto: AdjustUserStatsDto): Promise<{
        user_id: string;
        total_xp: number;
        streak_count: number;
        longest_streak: number;
        kaiwa_minutes: number;
        quiz_attempts: number;
        quiz_avg_score: number;
    }>;
    resetUserPassword(adminId: string, adminEmail: string, targetId: string, dto: ResetUserPasswordDto): Promise<{
        email: string;
        temporaryPassword: string;
    }>;
    deleteUser(adminId: string, adminEmail: string, targetId: string): Promise<{
        deleted: boolean;
        id: string;
        email: string;
    }>;
    sendBulkReminder(adminId: string, adminEmail: string, dto: SendReminderDto): Promise<{
        sentCount: number;
        title: string;
        message: string;
        recipients: User[];
    }>;
    getAuditLogs(pageRaw?: string, limitRaw?: string, search?: string): Promise<{
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
        items: AdminAuditLog[];
    }>;
    listVocabularies(search?: string): Promise<Vocabulary[]>;
    createVocabulary(actorId: string, actorEmail: string, dto: UpsertVocabularyDto): Promise<Vocabulary>;
    updateVocabulary(actorId: string, actorEmail: string, id: string, dto: UpdateVocabularyDto): Promise<Vocabulary>;
    deleteVocabulary(actorId: string, actorEmail: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    listQuizzes(search?: string): Promise<Quiz[]>;
    createQuiz(actorId: string, actorEmail: string, dto: UpsertQuizDto): Promise<Quiz>;
    updateQuiz(actorId: string, actorEmail: string, id: string, dto: UpdateQuizDto): Promise<Quiz>;
    deleteQuiz(actorId: string, actorEmail: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    listSpecs(search?: string): Promise<SpecDocument[]>;
    createSpec(actorId: string, actorEmail: string, dto: UpsertSpecDto): Promise<SpecDocument>;
    updateSpec(actorId: string, actorEmail: string, id: string, dto: UpdateSpecDto): Promise<SpecDocument>;
    deleteSpec(actorId: string, actorEmail: string, id: string): Promise<{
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
        auditLogs: never[] | AdminAuditLog[];
    }>;
}
