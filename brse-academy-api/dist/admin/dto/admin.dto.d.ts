import { UserRole } from '../../users/entities/user.entity';
export declare class UpdateAdminUserDto {
    role?: UserRole;
    status?: 'active' | 'suspended' | 'inactive';
    target_goal?: string;
    is_internal?: boolean;
}
export declare class AdjustUserStatsDto {
    total_xp?: number;
    streak_count?: number;
    longest_streak?: number;
    kaiwa_minutes?: number;
    quiz_attempts?: number;
    quiz_avg_score?: number;
}
export declare class ResetUserPasswordDto {
    new_password?: string;
}
export declare class SendReminderDto {
    user_ids: string[];
    title: string;
    message: string;
}
export declare class UpsertVocabularyDto {
    word: string;
    meaning_vi: string;
    language?: string;
    meaning_en?: string;
    meaning_ja?: string;
    pronunciation?: string;
    part_of_speech?: string;
    example?: string;
    example_translation?: string;
    is_it_term?: boolean;
    category?: string;
}
export declare class UpdateVocabularyDto {
    word?: string;
    meaning_vi?: string;
    language?: string;
    meaning_en?: string;
    meaning_ja?: string;
    pronunciation?: string;
    part_of_speech?: string;
    example?: string;
    example_translation?: string;
    is_it_term?: boolean;
    category?: string;
}
export declare class UpsertQuizDto {
    question: string;
    options: string[];
    correct_answer: string;
    explanation?: string;
    category?: string;
    lesson_id?: string;
}
export declare class UpdateQuizDto {
    question?: string;
    options?: string[];
    correct_answer?: string;
    explanation?: string;
    category?: string;
    lesson_id?: string;
}
export declare class UpsertSpecDto {
    title: string;
    content_jp: string;
    content_vi: string;
    project_type?: string;
    difficulty?: string;
}
export declare class UpdateSpecDto {
    title?: string;
    content_jp?: string;
    content_vi?: string;
    project_type?: string;
    difficulty?: string;
}
