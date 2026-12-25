import { UserGamificationStat } from './user-gamification-stat.entity';
import { UserVocabProgress } from '../../flashcards/entities/user-vocab-progress.entity';
export declare enum UserRole {
    STUDENT = "student",
    ADMIN = "admin"
}
export declare class User {
    id: string;
    email: string;
    password_hash: string;
    display_name: string;
    role: UserRole;
    auth_provider: string;
    status: string;
    target_goal: string;
    is_internal: boolean;
    last_login_at: Date | null;
    kaiwa_minutes: number;
    quiz_attempts: number;
    quiz_avg_score: number;
    created_at: Date;
    updated_at: Date;
    gamification_stat: UserGamificationStat;
    vocab_progress: UserVocabProgress[];
}
